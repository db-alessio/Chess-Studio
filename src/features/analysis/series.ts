import type { Move } from "chess.js";
import { plyKey, type PlyAnalysis, type MoveReview } from "@/lib/review";
import { getWhitePerspectiveScore, type EvalScore } from "@/components/ui/eval-bar";

export interface EvalPoint {
  index: number;
  value: number | null;
  score: EvalScore | null;
}

export function buildEvalSeries(
  moves: readonly Move[],
  analyses: Readonly<Record<string, PlyAnalysis>>,
  _reviews: readonly (MoveReview | null)[],
): EvalPoint[] {
  const points: EvalPoint[] = [{ index: -1, value: null, score: null }];
  let lastScore: EvalScore | null = null;
  if (moves[0]) {
    const analysis = analyses[plyKey(0, moves[0])];
    const line = analysis?.before[0];
    if (line) {
      lastScore = getWhitePerspectiveScore(line, moves[0].color);
      points[0].score = lastScore;
      points[0].value = evalScoreToValue(lastScore);
    }
  }

  moves.forEach((move, index) => {
    const review = _reviews[index];
    const analysis = analyses[plyKey(index, move)];
    let score: EvalScore | null = null;
    if (analysis?.terminal === "draw") {
      score = { kind: "draw" };
    } else if (analysis?.terminal === "checkmate") {
      score = { kind: "mate", value: move.color === "w" ? 1 : -1 };
    } else if (analysis?.after[0]) {
      score = getWhitePerspectiveScore(analysis.after[0], move.color === "w" ? "b" : "w");
    } else if (analysis?.before[0]) {
      score = getWhitePerspectiveScore(analysis.before[0], move.color);
    }
    if (score) lastScore = score;
    const value = score
      ? evalScoreToValue(score)
      : review
        ? move.color === "b" ? 1 - review.ep : review.ep
        : lastScore
          ? evalScoreToValue(lastScore)
          : null;
    if (!score && lastScore) score = lastScore;
    points.push({ index, value, score });
  });
  return points;
}

function evalScoreToValue(score: EvalScore): number {
  if (score.kind === "draw") return 0.5;
  if (score.kind === "mate") return score.value >= 0 ? 1 : 0;
  const cp = score.value;
  return 1 / (1 + Math.pow(10, -cp / 400));
}
