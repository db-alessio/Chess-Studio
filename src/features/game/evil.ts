import { Chess, type Move } from "chess.js";
import { parsePgn, type Color, type ChessMoveRecord } from "@/lib/chess";

export interface EloGame {
  playedAt: string;
  result: "1-0" | "0-1" | "1/2-1/2";
  userColor: Color;
  opponentElo: number;
  opponentKind?: "regular" | "special";
}

export interface EloEstimate {
  elo: number;
  validCount: number;
  provisional: boolean;
}

export function estimateChessStudioElo(
  games: readonly EloGame[],
  startingElo = 1100,
): EloEstimate {
  let elo = Math.max(100, Math.min(3150, Math.round(startingElo)));
  const validGames = games
    .filter((game) =>
      game.opponentKind !== "special"
      &&
      Number.isFinite(game.opponentElo)
      && game.opponentElo >= 100
      && game.opponentElo <= 3150,
    )
    .sort((left, right) => left.playedAt.localeCompare(right.playedAt));

  for (const game of validGames) {
    const expected = 1 / (1 + 10 ** ((game.opponentElo - elo) / 400));
    const userWon = game.result === (game.userColor === "w" ? "1-0" : "0-1");
    const score = game.result === "1/2-1/2" ? 0.5 : userWon ? 1 : 0;
    elo = Math.max(100, Math.min(3150, Math.round(elo + 32 * (score - expected))));
  }

  return {
    elo,
    validCount: validGames.length,
    provisional: validGames.length < 5,
  };
}

export type PersonalMoveBook = Record<string, Record<string, number>>;

function fenKey(fen: string): string {
  return fen.split(" ").slice(0, 4).join(" ");
}

function moveKey(move: Move): string {
  return `${move.from}${move.to}${move.promotion ?? ""}`;
}

export function buildPersonalMoveBook(
  games: readonly { pgn: string; userColor: Color }[],
): PersonalMoveBook {
  const book: PersonalMoveBook = {};

  for (const game of games) {
    const parsed = parsePgn(game.pgn);
    if (!parsed.ok) continue;
    const chess = new Chess();
    for (const move of parsed.moves) {
      if (move.color !== game.userColor) {
        chess.move(move);
        continue;
      }
      const key = fenKey(chess.fen());
      const moveKeyValue = moveKey(move);
      if (!book[key]) book[key] = {};
      book[key][moveKeyValue] = (book[key][moveKeyValue] ?? 0) + 1;
      chess.move(move);
    }
  }

  return book;
}

export function choosePersonalMove(
  book: PersonalMoveBook,
  fen: string,
  evilColor: Color,
  random = Math.random,
): ChessMoveRecord | null {
  const parts = fen.split(" ");
  if (parts[1] !== evilColor) return null;
  const candidates = book[fenKey(fen)];
  if (!candidates) return null;

  const entries = Object.entries(candidates);
  const total = entries.reduce((sum, [, frequency]) => sum + frequency, 0);
  if (total <= 0) return null;

  let roll = random() * total;
  for (const [key, frequency] of entries) {
    roll -= frequency;
    if (roll < 0) {
      const match = /^([a-h][1-8])([a-h][1-8])([qrbn])?$/.exec(key);
      if (!match) return null;
      return {
        from: match[1] as ChessMoveRecord["from"],
        to: match[2] as ChessMoveRecord["to"],
        ...(match[3] ? { promotion: match[3] as NonNullable<ChessMoveRecord["promotion"]> } : {}),
      };
    }
  }
  return null;
}
