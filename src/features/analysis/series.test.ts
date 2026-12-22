import { Chess } from "chess.js";
import { describe, expect, it } from "vitest";
import { plyKey, type PlyAnalysis, type MoveReview } from "@/lib/review";
import { buildEvalSeries } from "./series";

describe("buildEvalSeries", () => {
  it("converts black reviews to White perspective and keeps the last evaluation", () => {
    const chess = new Chess();
    const moves = [chess.move("e4"), chess.move("e5")];
    const first = moves[0];
    if (!first) throw new Error("missing move");
    const analyses: Record<string, PlyAnalysis> = {
      [plyKey(0, first)]: {
        before: [{ move: "e2e4", depth: 12, cp: 20 }],
        after: [],
        terminal: null,
      },
    };
    const blackReview: MoveReview = {
      ply: 1,
      san: "e5",
      color: "b",
      rank: "best",
      bestSan: null,
      ep: 0.7,
      loss: 0,
      repertoire: null,
    };
    const series = buildEvalSeries(moves, analyses, [null, blackReview]);
    expect(series[0].value).not.toBeNull();
    expect(series[2].value).toBeCloseTo(0.3);
    expect(series[1].value).not.toBeNull();
    expect(series[1].score).toEqual({ kind: "cp", value: 20 });
  });
});
