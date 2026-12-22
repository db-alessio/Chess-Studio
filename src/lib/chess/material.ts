import { Chess, type Move } from "chess.js";
import type { Color } from "./index";

export type CapturablePiece = "p" | "n" | "b" | "r" | "q";
export type CapturedPieces = Partial<Record<CapturablePiece, number>>;

export interface MaterialSummary {
  captured: Record<Color, CapturedPieces>;
  whiteCaptured: CapturedPieces;
  blackCaptured: CapturedPieces;
  whiteMaterial: number;
  blackMaterial: number;
  advantage: number;
  advantageColor: Color | null;
}

const PIECE_VALUES: Record<CapturablePiece, number> = {
  p: 1,
  n: 3,
  b: 3,
  r: 5,
  q: 9,
};

export function calculateMaterial(history: readonly Move[]): MaterialSummary {
  const captured: Record<Color, CapturedPieces> = { w: {}, b: {} };

  for (const move of history) {
    if (!move.captured) continue;
    if (move.captured === "k") continue;
    const piece = move.captured as CapturablePiece;
    const moverCaptures = captured[move.color];
    moverCaptures[piece] = (moverCaptures[piece] ?? 0) + 1;
  }

  const game = new Chess();
  for (const move of history) {
    game.move({ from: move.from, to: move.to, ...(move.promotion ? { promotion: move.promotion } : {}) });
  }

  let whiteMaterial = 0;
  let blackMaterial = 0;
  for (const row of game.board()) {
    for (const piece of row) {
      if (!piece || piece.type === "k") continue;
      const value = PIECE_VALUES[piece.type];
      if (piece.color === "w") whiteMaterial += value;
      else blackMaterial += value;
    }
  }

  const advantage = whiteMaterial - blackMaterial;
  return {
    captured,
    whiteCaptured: captured.w,
    blackCaptured: captured.b,
    whiteMaterial,
    blackMaterial,
    advantage,
    advantageColor: advantage === 0 ? null : advantage > 0 ? "w" : "b",
  };
}

export const calculateMaterialSummary = calculateMaterial;
export const getMaterialSummary = calculateMaterial;
