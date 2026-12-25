import { Chess } from "chess.js";
import { describe, expect, it } from "vitest";
import { buildMoveComment } from "./comments";

describe("buildMoveComment", () => {
  it("mentions mate before other categories", () => {
    const game = new Chess();
    game.move("f3");
    game.move("e5");
    game.move("g4");
    const move = game.move("Qh4#");
    expect(move).not.toBeNull();
    expect(buildMoveComment({
      move: move!,
      analysis: { before: [{ move: "d8h4", mate: 1, depth: 12 }], after: [], terminal: "checkmate" },
      rank: "blunder",
      elo: 1500,
      perspective: "opponent",
    })).toContain("matto");
  });

  it("builds a second-person comment for the user", () => {
    const game = new Chess();
    const move = game.move("e4");
    expect(move).not.toBeNull();
    expect(buildMoveComment({
      move: move!,
      analysis: { before: [{ move: "e2e4", cp: 30, depth: 12 }], after: [{ move: "e7e5", cp: -30, depth: 12 }], terminal: null },
      rank: "good",
      elo: 1500,
      perspective: "user",
    })).toMatch(/Hai|centr/i);
  });

  it("uses neutral color subjects for pasted PGNs", () => {
    const game = new Chess();
    const move = game.move("e4");
    expect(move).not.toBeNull();
    const comment = buildMoveComment({
      move: move!,
      analysis: { before: [{ move: "e2e4", cp: 30, depth: 12 }], after: [], terminal: null },
      rank: "good",
      elo: 1500,
      perspective: "neutral",
    });
    expect(comment).toContain("Il Bianco");
    expect(comment).not.toMatch(/Hai|L'avversario/);
  });

  it("describes a brilliant attacked piece as a sacrifice", () => {
    const game = new Chess();
    game.move("d4");
    game.move("d5");
    game.move("Nc3");
    game.move("e6");
    game.move("Nf3");
    game.move("f6");
    const move = game.move("Ne5");
    expect(move).not.toBeNull();
    const comment = buildMoveComment({
      move: move!,
      analysis: { before: [{ move: "d5e4", cp: 20, depth: 12 }], after: [], terminal: null },
      rank: "brilliant",
      elo: 1500,
      perspective: "neutral",
    });
    expect(comment).toMatch(/sacrific|sacrifica/i);
  });
});
