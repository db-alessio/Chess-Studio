import type { Chess } from "chess.js";
import type { ChessMoveRecord, Color, Square } from "@/lib/chess";

export interface Premove {
  from: Square;
  to: Square;
}

export function createPremove(
  game: Chess,
  from: Square,
  to: Square,
  playerColor: Color,
): Premove | null {
  if (game.turn() === playerColor) return null;
  const piece = game.get(from);
  if (!piece || piece.color !== playerColor || from === to) return null;
  return { from, to };
}

export function executePremove(game: Chess, premove: Premove): ChessMoveRecord | null {
  const candidates = game.moves({ square: premove.from, verbose: true })
    .filter((move) => move.to === premove.to);
  if (candidates.length === 0) return null;
  const candidate = candidates.find((move) => move.promotion === "q")
    ?? candidates.find((move) => !move.promotion)
    ?? candidates[0];
  return {
    from: premove.from,
    to: premove.to,
    ...(candidate.promotion === "q" ? { promotion: "q" as const } : {}),
  };
}
