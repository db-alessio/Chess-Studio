import type { MoveRank } from "@/lib/chess";
import type { MoveReview } from "@/lib/review";
import { gameAccuracy } from "./accuracy";

export interface GameSummary {
  accuracy: number | null;
  counts: Record<MoveRank, number>;
  analysedMoves: number;
  totalMoves: number;
}

const RANKS: readonly MoveRank[] = [
  "brilliant",
  "great",
  "best",
  "excellent",
  "good",
  "book",
  "tricky",
  "inaccuracy",
  "mistake",
  "miss",
  "blunder",
];

export function summarizeGame(reviews: readonly (MoveReview | null)[]): Record<"w" | "b", GameSummary> {
  const summarize = (color: "w" | "b"): GameSummary => {
    const counts = Object.fromEntries(RANKS.map((rank) => [rank, 0])) as Record<MoveRank, number>;
    const matching = reviews.filter((review): review is MoveReview =>
      review !== null && review.color === color,
    );
    const losses: number[] = [];
    for (const review of matching) {
      counts[review.rank] += 1;
      losses.push(review.loss);
    }
    return {
      accuracy: gameAccuracy(losses),
      counts,
      analysedMoves: matching.length,
      totalMoves: reviews.filter((review) => review?.color === color).length,
    };
  };
  return { w: summarize("w"), b: summarize("b") };
}
