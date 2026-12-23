import { describe, expect, it } from "vitest";
import type { Move } from "chess.js";
import { chooseChessSound } from "./index";

function move(overrides: Partial<Move>): Move {
  return {
    san: "e4",
    lan: "e2e4",
    before: "",
    after: "",
    color: "w",
    from: "e2",
    to: "e4",
    piece: "p",
    isCapture: () => false,
    isPromotion: () => false,
    isEnPassant: () => false,
    isKingsideCastle: () => false,
    isQueensideCastle: () => false,
    isBigPawn: () => false,
    ...overrides,
  } as Move;
}

describe("chooseChessSound", () => {
  it("chooses distinct sounds", () => {
    expect(chooseChessSound(move({ san: "Nxf3", captured: "n" }))).toBe("capture");
    expect(chooseChessSound(move({ san: "O-O" }))).toBe("castle");
    expect(chooseChessSound(move({ san: "e8=Q", promotion: "q" }))).toBe("promotion");
    expect(chooseChessSound(move({ san: "Qh5+" }))).toBe("check");
    expect(chooseChessSound(move({ san: "d4" }))).toBe("move");
  });

  it("uses game end before move details", () => {
    expect(chooseChessSound(move({ san: "Qxf7#" }), true)).toBe("gameEnd");
  });
});
