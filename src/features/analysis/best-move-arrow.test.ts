import { Chess } from "chess.js";
import { describe, expect, it } from "vitest";
import type { MoveReview, PlyAnalysis } from "@/lib/review";
import { bestMoveArrow } from "./best-move-arrow";

function review(bestSan: string | null): MoveReview {
  return {
    ply: 0,
    san: "Qf6",
    color: "w",
    rank: "mistake",
    bestSan,
    ep: 0.5,
    loss: 0.1,
    repertoire: null,
  };
}

describe("bestMoveArrow", () => {
  it("uses Stockfish UCI to draw the alternative from the previous position", () => {
    const game = new Chess();
    const move = game.move("e4");
    expect(move).not.toBeNull();
    const analysis: PlyAnalysis = {
      before: [{ move: "d2d4", cp: 30, depth: 12 }],
      after: [],
      terminal: null,
    };

    expect(bestMoveArrow({
      move,
      review: review("d4"),
      analysis,
    })).toEqual([{
      startSquare: "d2",
      endSquare: "d4",
      color: "var(--success)",
    }]);
  });

  it("does not draw an arrow for the already-best move", () => {
    const game = new Chess();
    const move = game.move("e4");
    expect(move).not.toBeNull();
    expect(bestMoveArrow({
      move,
      review: review(null),
      analysis: {
        before: [{ move: "e2e4", cp: 30, depth: 12 }],
        after: [],
        terminal: null,
      },
    })).toEqual([]);
  });

  it("does not draw an arrow for an illegal or missing Stockfish move", () => {
    const game = new Chess();
    const move = game.move("e4");
    expect(move).not.toBeNull();
    expect(bestMoveArrow({
      move,
      review: review("Nf3"),
      analysis: {
        before: [{ move: "e2e5", cp: 30, depth: 12 }],
        after: [],
        terminal: null,
      },
    })).toEqual([]);
  });
});
