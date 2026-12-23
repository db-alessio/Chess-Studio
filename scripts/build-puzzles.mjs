import fs from "node:fs";
import readline from "node:readline";
import { mkdir, writeFile } from "node:fs/promises";
import { Chess } from "chess.js";

const THEMES = ["fork", "pin", "skewer", "discoveredAttack", "mateIn1", "mateIn2"];
const DIFFICULTIES = ["easy", "medium", "hard"];
const LIMIT_PER_BUCKET = 33;
const MIN_POPULARITY = 85;

const inputPath = process.argv[2];
const outputPath = process.argv[3] ?? "public/study/puzzles.json";
if (!inputPath) {
  console.error("Uso: node scripts/build-puzzles.mjs <lichess-puzzles.csv> [output.json]");
  process.exit(1);
}

function parseCsvLine(line) {
  const fields = [];
  let field = "";
  let quoted = false;
  for (let index = 0; index < line.length; index += 1) {
    const char = line[index];
    if (char === '"' && quoted && line[index + 1] === '"') {
      field += '"';
      index += 1;
    } else if (char === '"') {
      quoted = !quoted;
    } else if (char === "," && !quoted) {
      fields.push(field);
      field = "";
    } else {
      field += char;
    }
  }
  fields.push(field);
  return fields;
}

function difficultyForRating(rating) {
  if (rating < 1200) return "easy";
  if (rating < 1700) return "medium";
  return "hard";
}

function applyUci(game, uci) {
  if (!/^[a-h][1-8][a-h][1-8][qrbn]?$/u.test(uci)) return false;
  try {
    game.move({
      from: uci.slice(0, 2),
      to: uci.slice(2, 4),
      ...(uci.length === 5 ? { promotion: uci[4] } : {}),
    });
    return true;
  } catch {
    return false;
  }
}

function validPuzzle(row) {
  if (!row.FEN || !row.Moves) return false;
  const moves = row.Moves.trim().split(/\s+/u).filter(Boolean);
  if (moves.length < 2) return false;
  const game = new Chess();
  try {
    game.load(row.FEN);
  } catch {
    return false;
  }
  for (const move of moves) {
    if (!applyUci(game, move)) return false;
  }
  return true;
}

const buckets = new Map();
for (const theme of THEMES) {
  for (const difficulty of DIFFICULTIES) {
    buckets.set(`${theme}:${difficulty}`, []);
  }
}

const input = fs.createReadStream(inputPath, { encoding: "utf8" });
const lines = readline.createInterface({ input, crlfDelay: Infinity });
let headers = null;

for await (const line of lines) {
  if (!headers) {
    headers = parseCsvLine(line);
    continue;
  }
  if (!line.trim()) continue;
  const values = parseCsvLine(line);
  const row = Object.fromEntries(headers.map((header, index) => [header, values[index] ?? ""]));
  const popularity = Number(row.Popularity);
  const rating = Number(row.Rating);
  if (!Number.isFinite(popularity) || popularity < MIN_POPULARITY) continue;
  if (!Number.isFinite(rating) || rating <= 0) continue;
  if (!validPuzzle(row)) continue;

  const puzzleThemes = new Set(String(row.Themes).trim().split(/\s+/u));
  const difficulty = difficultyForRating(rating);
  for (const theme of THEMES) {
    if (!puzzleThemes.has(theme)) continue;
    const bucket = buckets.get(`${theme}:${difficulty}`);
    if (bucket && bucket.length < LIMIT_PER_BUCKET) {
      bucket.push({
        id: row.PuzzleId,
        fen: row.FEN,
        moves: row.Moves.trim().split(/\s+/u),
        rating,
        theme,
        difficulty,
      });
    }
  }
}

const puzzles = [];
const seen = new Set();
for (const theme of THEMES) {
  for (const difficulty of DIFFICULTIES) {
    for (const puzzle of buckets.get(`${theme}:${difficulty}`) ?? []) {
      const key = `${puzzle.id}:${puzzle.theme}`;
      if (seen.has(key)) continue;
      seen.add(key);
      puzzles.push(puzzle);
    }
  }
}

await mkdir(outputPath.slice(0, outputPath.lastIndexOf("/")), { recursive: true }).catch(() => {});
await writeFile(
  outputPath,
  `${JSON.stringify({
    source: "https://database.lichess.org",
    puzzles,
  }, null, 2)}\n`,
  "utf8",
);

console.log(`Generati ${puzzles.length} puzzle in ${outputPath}`);
