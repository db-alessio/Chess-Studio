import { describe, expect, it } from "vitest";
import type { MoveReview } from "@/lib/review";
import { summarizeGame } from "./summary";

function review(ply: number, color: "w" | "b", rank: MoveReview["rank"], loss = 0.01): MoveReview {
  return { ply, san: "e4", color, rank, bestSan: null, ep: 0.5, loss, repertoire: null };
}

describe("summarizeGame", () => {
  it("counts ranks and moves by color", () => {
    const summary = summarizeGame([
      review(0, "w", "best"),
      review(1, "b", "blunder", 0.2),
      review(2, "w", "mistake", 0.1),
      null,
    ]);
    expect(summary.w.counts.best).toBe(1);
    expect(summary.w.counts.mistake).toBe(1);
    expect(summary.b.counts.blunder).toBe(1);
    expect(summary.w.analysedMoves).toBe(2);
    expect(summary.b.analysedMoves).toBe(1);
  });
});
