import { Chess, type Move } from "chess.js";
import type { ChessMoveRecord } from "./index";

export const PGN_MAX_CHARS = 100_000;
export const PGN_MAX_PLIES = 400;

export interface BuildPgnOptions {
  moves: readonly ChessMoveRecord[];
  white: string;
  black: string;
  result: "1-0" | "0-1" | "1/2-1/2" | "*";
  date?: string;
  timeControl?: string;
  termination?: string;
}

export type ParsePgnResult =
  | { ok: true; moves: Move[]; headers: Record<string, string>; result: string }
  | { ok: false; reason: "empty" | "too-long" | "illegal" | "too-many-moves" | "no-moves" };

function pad2(value: number): string {
  return String(value).padStart(2, "0");
}

export function buildPgn({
  moves,
  white,
  black,
  result,
  date,
  timeControl,
  termination,
}: BuildPgnOptions): string {
  const chess = new Chess();
  for (const move of moves) {
    chess.move(move);
  }
  const now = new Date();
  const dateValue = date ?? `${now.getFullYear()}.${pad2(now.getMonth() + 1)}.${pad2(now.getDate())}`;
  chess.setHeader("Event", "Chess Studio");
  chess.setHeader("Date", dateValue);
  chess.setHeader("White", white);
  chess.setHeader("Black", black);
  chess.setHeader("Result", result);
  if (timeControl) chess.setHeader("TimeControl", timeControl);
  if (termination) chess.setHeader("Termination", termination);
  return chess.pgn();
}

export function parsePgn(text: string): ParsePgnResult {
  if (!text.trim()) return { ok: false, reason: "empty" };
  if (text.length > PGN_MAX_CHARS) return { ok: false, reason: "too-long" };

  try {
    const chess = new Chess();
    chess.loadPgn(text);
    const moves = chess.history({ verbose: true });
    if (moves.length === 0) return { ok: false, reason: "no-moves" };
    if (moves.length > PGN_MAX_PLIES) return { ok: false, reason: "too-many-moves" };
    const headers = chess.getHeaders();
    return {
      ok: true,
      moves,
      headers,
      result: headers.Result ?? "*",
    };
  } catch {
    return { ok: false, reason: "illegal" };
  }
}
