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
      isUser: false,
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
      isUser: true,
    })).toMatch(/Hai|centr/i);
  });
});
