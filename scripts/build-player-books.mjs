import { readFile, mkdir, writeFile, access } from "node:fs/promises";
import { join } from "node:path";
import { Chess } from "chess.js";

const players = [
  { id: "carlsen", aliases: ["Carlsen", "Magnus Carlsen"] },
  { id: "kasparov", aliases: ["Kasparov", "Garry Kasparov"] },
  { id: "caruana", aliases: ["Caruana", "Fabiano Caruana"] },
  { id: "nakamura", aliases: ["Nakamura", "Hikaru Nakamura"] },
  { id: "fischer", aliases: ["Fischer", "Bobby Fischer", "Robert James Fischer"] },
  { id: "tal", aliases: ["Tal", "Mikhail Tal"] },
];

const sourceDir = join(process.cwd(), "data", "player-pgn");
const outputDir = join(process.cwd(), "public", "player-books");

function fenKey(fen) {
  return fen.split(" ").slice(0, 4).join(" ");
}

function splitPgn(text) {
  const chunks = text
    .replace(/^\uFEFF/, "")
    .split(/\r?\n\r?\n(?=\[[A-Za-z])/)
    .map((chunk) => chunk.trim())
    .filter(Boolean);
  return chunks.length > 1 ? chunks : [text.trim()];
}

function headerName(headers, color) {
  const white = String(headers.White ?? "");
  const black = String(headers.Black ?? "");
  return color === "w" ? white : black;
}

function matchesPlayer(headerNameValue, aliases) {
  const normalized = headerNameValue.toLowerName?.() ?? headerNameValue.toLowerCase();
  return aliases.some((alias) => normalized.includes(alias.toLowerCase()));
}

for (const player of players) {
  const source = join(sourceDir, `${player.id}.pgn`);
  try {
    await access(source);
  } catch {
    console.log(`[skip] ${player.id}: file mancante ${source}`);
    continue;
  }

  let text;
  try {
    text = await readFile(source, "utf8");
  } catch {
    console.log(`[skip] ${player.id}: lettura fallita`);
    continue;
  }

  const book = {};
  let readable = 0;
  for (const chunk of splitPgn(text)) {
    try {
      const chess = new Chess();
      chess.loadPgn(chunk);
      const headers = chess.getHeaders();
      const playerColor = matchesPlayer(headerName(headers, "w"), player.aliases)
        ? "w"
        : matchesPlayer(headerName(headers, "b"), player.aliases)
          ? "b"
          : null;
      if (!playerColor) continue;
      const moves = chess.history({ verbose: true });
      const replay = new Chess();
      readable += 1;
      for (let index = 0; index < Math.min(moves.length, 20); index += 1) {
        const move = moves[index];
        if (move.color === playerColor) {
          const position = fenKey(replay.fen());
          const moveKey = `${move.from}${move.to}${move.promotion ?? ""}`;
          book[position] ??= {};
          book[position][moveKey] = (book[position][moveKey] ?? 0) + 1;
        }
        try {
          replay.move(move);
        } catch {
          break;
        }
      }
    } catch {
      // Skip unreadable games.
    }
  }

  const filtered = {};
  for (const [position, moves] of Object.entries(book)) {
    const total = Object.values(moves).reduce((sum, count) => sum + count, 0);
    if (total >= 2) filtered[position] = moves;
  }

  let json = JSON.stringify(filtered);
  if (json.length > 300 * 1024) {
    const entries = Object.entries(filtered)
      .sort((left, right) =>
        Object.values(right[1]).reduce((a, b) => a + b, 0)
        - Object.values(left[1]).reduce((a, b) => a + b, 0),
      );
    const trimmed = {};
    for (const [position, moves] of entries) {
      trimmed[position] = moves;
      if (JSON.stringify(trimmed).length > 300 * 1024) {
        delete trimmed[position];
      }
    }
    json = JSON.stringify(trimmed);
  }

  await mkdir(outputDir, { recursive: true });
  await writeFile(join(outputDir, `${player.id}.json`), json, "utf8");
  console.log(`[ok] ${player.id}: ${readable} partite leggibili`);
}
