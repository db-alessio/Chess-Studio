import type { Move } from "chess.js";
import { plyKey, type PlyAnalysis, type MoveReview } from "@/lib/review";
import { scoreToExpectedPoints } from "@/lib/chess";
import { ANALYSIS_ELO } from "./config";

export interface EvalPoint {
  index: number;
  value: number | null;
}

export function buildEvalSeries(
  moves: readonly Move[],
  analyses: Readonly<Record<string, PlyAnalysis>>,
  _reviews: readonly (MoveReview | null)[],
): EvalPoint[] {
  const points: EvalPoint[] = [{ index: -1, value: null }];
  if (moves[0]) {
    const analysis = analyses[plyKey(0, moves[0])];
    const line = analysis?.before[0];
    if (line) {
      const sideValue = scoreToExpectedPoints(line, ANALYSIS_ELO);
      points[0].value = moves[0].color === "b" ? 1 - sideValue : sideValue;
    }
  }

  moves.forEach((move, index) => {
    const review = _reviews[index];
    points.push({
      index,
      value: review ? (move.color === "b" ? 1 - review.ep : review.ep) : null,
    });
  });
  return points;
}
