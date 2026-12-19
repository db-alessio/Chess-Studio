import { Chess, type Move } from "chess.js";

/** Mossa in notazione UCI ("e2e4", "e7e8q"). */
export function moveToUci(move: Pick<Move, "from" | "to" | "promotion">): string {
  return `${move.from}${move.to}${move.promotion ?? ""}`;
}

/** Applica una mossa UCI a una FEN e restituisce la mossa risultante, o null se illegale. */
export function uciToMove(fen: string, uci: string): Move | null {
  if (!/^[a-h][1-8][a-h][1-8][qrbn]?$/.test(uci)) return null;
  try {
    return new Chess(fen).move({
      from: uci.slice(0, 2),
      to: uci.slice(2, 4),
      ...(uci.length > 4 ? { promotion: uci[4] } : {}),
    });
  } catch {
    return null;
  }
}
