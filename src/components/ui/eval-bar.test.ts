import { describe, expect, it } from "vitest";
import {
  evalBarHeight,
  formatStockfishScore,
  getWhitePerspectiveScore,
  type EvalScore,
} from "./eval-bar";

describe("Stockfish evaluation formatting", () => {
  it("converts centipawns and mate signs to the White perspective", () => {
    expect(getWhitePerspectiveScore({ move: "e7e5", cp: 150, depth: 12 }, "w"))
      .toEqual({ kind: "cp", value: 150 });
    expect(getWhitePerspectiveScore({ move: "e7e5", cp: 150, depth: 12 }, "b"))
      .toEqual({ kind: "cp", value: -150 });
    expect(getWhitePerspectiveScore({ move: "e7e5", mate: 3, depth: 12 }, "b"))
      .toEqual({ kind: "mate", value: -3 });
  });

  it("formats centipawn and mate scores", () => {
    expect(formatStockfishScore({ kind: "cp", value: 150 })).toBe("+1.5");
    expect(formatStockfishScore({ kind: "cp", value: -80 })).toBe("-0.8");
    expect(formatStockfishScore({ kind: "mate", value: 3 })).toBe("M3");
    expect(formatStockfishScore({ kind: "mate", value: -3 })).toBe("-M3");
    expect(formatStockfishScore({ kind: "draw" })).toBe("Patta");
  });

  it("uses a saturating height curve and handles terminal scores", () => {
    expect(evalBarHeight({ kind: "cp", value: 0 })).toBeCloseTo(50);
    expect(evalBarHeight({ kind: "cp", value: 3000 })).toBeGreaterThan(99);
    expect(evalBarHeight({ kind: "cp", value: -3000 })).toBeLessThan(1);
    expect(evalBarHeight({ kind: "mate", value: 3 })).toBe(100);
    expect(evalBarHeight({ kind: "mate", value: -3 })).toBe(0);
    expect(evalBarHeight({ kind: "draw" })).toBe(50);
    expect(evalBarHeight(null)).toBe(50);
  });

  it("keeps the score type explicit", () => {
    const score: EvalScore = { kind: "mate", value: 3 };
    expect(formatStockfishScore(score)).toBe("M3");
  });
});
