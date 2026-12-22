import { Chess } from "chess.js";
import { describe, expect, it } from "vitest";
import { calculateMaterial } from "./material";

describe("calculateMaterial", () => {
  it("counts an ordinary capture", () => {
    const game = new Chess();
    for (const move of ["e4", "d5", "exd5"]) game.move(move);
    const summary = calculateMaterial(game.history({ verbose: true }));
    expect(summary.captured.w.p).toBe(1);
    expect(summary.advantage).toBe(1);
  });

  it("counts en passant as a pawn capture", () => {
    const game = new Chess();
    for (const move of ["e4", "a6", "e5", "d5", "exd6"]) game.move(move);
    const summary = calculateMaterial(game.history({ verbose: true }));
    expect(summary.captured.w.p).toBe(1);
  });

  it("calculates promoted material from the final board", () => {
    const game = new Chess();
    for (const move of ["a4", "h5", "a5", "h4", "a6", "h3", "axb7", "hxg2", "bxa8=Q"]) {
      game.move(move);
    }
    const summary = calculateMaterial(game.history({ verbose: true }));
    expect(summary.whiteMaterial).toBeGreaterThan(summary.blackMaterial);
    expect(summary.advantage).toBe(summary.whiteMaterial - summary.blackMaterial);
  });

  it("recalculates material after undoing a capture", () => {
    const game = new Chess();
    for (const move of ["e4", "d5", "exd5"]) game.move(move);
    const beforeUndo = calculateMaterial(game.history({ verbose: true }));
    game.undo();
    const afterUndo = calculateMaterial(game.history({ verbose: true }));
    expect(beforeUndo.captured.w.p).toBe(1);
    expect(afterUndo.captured.w.p).toBeUndefined();
  });
});
