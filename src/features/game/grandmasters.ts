import { Chess, type Move } from "chess.js";
import type { ChessMoveRecord, Color } from "@/lib/chess";

export interface GrandmasterBot {
  id: "carlsen" | "kasparov" | "caruana" | "nakamura" | "fischer" | "tal";
  name: string;
  elo: number;
  peakDate: string;
  piece: "king" | "queen" | "rook" | "bishop" | "knight" | "pawn";
  color: number;
}

export const GRANDMASTER_BOTS: readonly GrandmasterBot[] = [
  { id: "carlsen", name: "Carlsen", elo: 2882, peakDate: "maggio 2014", piece: "king", color: 170 },
  { id: "kasparov", name: "Kasparov", elo: 2851, peakDate: "luglio 1999", piece: "queen", color: 20 },
  { id: "caruana", name: "Caruana", elo: 2844, peakDate: "ottobre 2014", piece: "rook", color: 210 },
  { id: "nakamura", name: "Nakamura", elo: 2816, peakDate: "ottobre 2015", piece: "knight", color: 75 },
  { id: "fischer", name: "Fischer", elo: 2785, peakDate: "luglio 1972", piece: "bishop", color: 310 },
  { id: "tal", name: "Tal", elo: 2705, peakDate: "gennaio 1980", piece: "pawn", color: 345 },
];

export type PlayerMoveBook = Record<string, Record<string, number>>;

export function fenKey(fen: string): string {
  return fen.split(" ").slice(0, 4).join(" ");
}

export function buildGrandmasterBook(
  games: readonly { moves: readonly Move[]; playerColor: Color }[],
): PlayerMoveBook {
  const book: PlayerMoveBook = {};
  for (const game of games) {
    const chess = new Chess();
    for (let index = 0; index < Math.min(game.moves.length, 20); index += 1) {
      const move = game.moves[index];
      if (!move) break;
      if (move.color === game.playerColor) {
        const key = fenKey(chess.fen());
        const moveKey = `${move.from}${move.to}${move.promotion ?? ""}`;
        if (!book[key]) book[key] = {};
        book[key][moveKey] = (book[key][moveKey] ?? 0) + 1;
      }
      try {
        chess.move(move);
      } catch {
        break;
      }
    }
  }
  const filtered: PlayerMoveBook = {};
  for (const [position, moves] of Object.entries(book)) {
    const valid = Object.entries(moves).filter(([, count]) => count >= 1);
    const total = valid.reduce((sum, [, count]) => sum + count, 0);
    if (total >= 2) filtered[position] = Object.fromEntries(valid);
  }
  return filtered;
}

export function chooseGrandmasterMove(
  book: PlayerMoveBook,
  fen: string,
  random = Math.random,
): ChessMoveRecord | null {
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
