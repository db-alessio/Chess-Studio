import type { Chess } from "chess.js";

export type GamePhase = "apertura" | "mediogioco" | "finale";

export function classifyErrorPhase(chess: Chess, ply: number): GamePhase {
  if (ply < 20) return "apertura";
  const queens = chess
    .board()
    .flat()
    .filter((piece) => piece?.type === "q").length;
  const pieces = chess
    .board()
    .flat()
    .filter((piece) => piece !== null).length;
  if (queens === 0 || pieces <= 12) return "finale";
  return "mediogioco";
}
