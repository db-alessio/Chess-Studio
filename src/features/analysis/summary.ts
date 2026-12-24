import type { MoveRank } from "@/lib/chess";
import { classifyErrorPhase, getTacticKind, scoreToExpectedPoints, uciToMove } from "@/lib/chess";
import type { Move } from "chess.js";
import { Chess } from "chess.js";
import type { MoveReview, PlyAnalysis } from "@/lib/review";
import { plyKey } from "@/lib/review";
import { gameAccuracy, isAccuracyMoveEligible } from "./accuracy";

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

export type AnalysisPhase = "apertura" | "mediogioco" | "finale";

export interface DetailedPlayerSummary {
  accuracy: number | null;
  estimatedElo: number | null;
  nonBookMoves: number;
  counts: Record<MoveRank, number>;
  phases: Record<AnalysisPhase, number | null>;
  tacticAccuracy: number | null;
  strategyAccuracy: number | null;
}

export function buildDetailedSummary({
  moves,
  reviews,
  analyses,
  elo,
}: {
  moves: readonly Move[];
  reviews: readonly (MoveReview | null)[];
  analyses: Readonly<Record<string, PlyAnalysis>>;
  elo: number;
}): Record<"w" | "b", DetailedPlayerSummary> {
  const build = (color: "w" | "b"): DetailedPlayerSummary => {
    const counts = Object.fromEntries(RANKS.map((rank) => [rank, 0])) as Record<MoveRank, number>;
    const phaseLosses: Record<AnalysisPhase, number[]> = {
      apertura: [],
      mediogioco: [],
      finale: [],
    };
    const tacticLosses: number[] = [];
    const strategyLosses: number[] = [];
    const nonBookLosses: number[] = [];
    let nonBookMoves = 0;
    const replay = new Chess();

    for (let index = 0; index < moves.length; index += 1) {
      const move = moves[index];
      if (!move) continue;
      const review = reviews[index];
      if (move.color === color) {
        if (review) {
          counts[review.rank] += 1;
          const nonBook = review.rank !== "book";
          if (nonBook) {
            nonBookMoves += 1;
            const analysis = analyses[plyKey(index, move)];
            const expectedPointsBefore = analysis?.before[0]
              ? scoreToExpectedPoints(analysis.before[0], elo)
              : null;
            const eligible = isAccuracyMoveEligible(review.rank, expectedPointsBefore);
            if (eligible) nonBookLosses.push(review.loss);
            if (eligible) phaseLosses[classifyErrorPhase(replay, index)].push(review.loss);
            const best = analysis?.before[0]
              ? uciToMove(move.before, analysis.before[0].move)
              : null;
            if (eligible) {
              if (best && getTacticKind(best, elo)) tacticLosses.push(review.loss);
              else strategyLosses.push(review.loss);
            }
          }
        }
      }
      replay.move(move);
    }

    return {
      accuracy: gameAccuracy(nonBookLosses),
      estimatedElo: null,
      nonBookMoves,
      counts,
      phases: {
        apertura: phaseLosses.apertura.length > 0 ? gameAccuracy(phaseLosses.apertura) : null,
        mediogioco: phaseLosses.mediogioco.length > 0 ? gameAccuracy(phaseLosses.mediogioco) : null,
        finale: phaseLosses.finale.length > 0 ? gameAccuracy(phaseLosses.finale) : null,
      },
      tacticAccuracy: tacticLosses.length > 0 ? gameAccuracy(tacticLosses) : null,
      strategyAccuracy: strategyLosses.length > 0 ? gameAccuracy(strategyLosses) : null,
    };
  };
  return { w: build("w"), b: build("b") };
}
