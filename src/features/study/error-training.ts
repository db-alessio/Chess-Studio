import { Chess, type Move } from "chess.js";
import { parsePgn, type Color } from "@/lib/chess";
import { buildReviews, plyKey, type PlyAnalysis, type MoveReview } from "@/lib/review";

export type ErrorPhase = "apertura" | "mediogioco" | "finale";

export interface ErrorExercise {
  id: string;
  gameId: string;
  pgn: string;
  ply: number;
  color: Color;
  fen: string;
  bestSan: string;
  bestUci: string;
  bestCp: number;
  bestDepth: number;
  rank: "mistake" | "miss" | "blunder";
  phase: ErrorPhase;
}

export interface GameWithAnalysis {
  id: string;
  pgn: string;
  userColor: Color | null;
  analyses: Record<string, PlyAnalysis>;
}

export function classifyErrorPhase(chess: Chess, ply: number): ErrorPhase {
  if (ply < 20) return "apertura";
  const queens = chess
    .board()
    .flat()
    .filter((piece) => piece?.type === "q").length;
  const pieces = chess
    .board()
    .flat()
    .filter((piece) => piece !== null).length;
  if (queens === 0 || pieces <= 12) return "finale";
  return "mediogioco";
}

export function extractErrorExercises(
  games: readonly GameWithAnalysis[],
  elo = 1500,
): ErrorExercise[] {
  const exercises: ErrorExercise[] = [];
  for (const game of games) {
    if (!game.userColor) continue;
    const parsed = parsePgn(game.pgn);
    if (!parsed.ok) continue;
    const reviews = buildReviews(parsed.moves, game.analyses, elo, null);
    const replay = new Chess();
    parsed.moves.forEach((move: Move, index: number) => {
      if (move.color !== game.userColor) {
        replay.move(move);
        return;
      }
      const review: MoveReview | null = reviews[index] ?? null;
      if (
        review
        && (review.rank === "mistake" || review.rank === "miss" || review.rank === "blunder")
        && review.bestSan
      ) {
        const analysis = game.analyses[plyKey(index, move)];
        const bestUci = analysis?.before[0]?.move;
        if (bestUci) {
          exercises.push({
            id: `${game.id}:${index}`,
            gameId: game.id,
            pgn: game.pgn,
            ply: index,
            color: move.color,
            fen: replay.fen(),
            bestSan: review.bestSan,
            bestUci,
            bestCp: analysis.before[0]?.cp ?? 0,
            bestDepth: analysis.before[0]?.depth ?? 12,
            rank: review.rank,
            phase: classifyErrorPhase(replay, index),
          });
        }
      }
      replay.move(move);
    });
  }
  return exercises;
}

export type ReviewState =
  | { status: "wrong"; nextReviewAt: string; streak: 0 }
  | { status: "resolved"; nextReviewAt: string; streak: 1 | 2 | 3 }
  | { status: "learned"; nextReviewAt: null; streak: 4 };

export type ErrorReviewProgress = Record<string, ReviewState>;

export function applyErrorReview(
  progress: ErrorReviewProgress,
  exerciseId: string,
  solved: boolean,
  now = new Date(),
): ErrorReviewProgress {
  if (!solved) {
    const next = new Date(now);
    next.setUTCDate(next.getUTCDate() + 1);
    return {
      ...progress,
      [exerciseId]: { status: "wrong", nextReviewAt: next.toISOString(), streak: 0 },
    };
  }

  const previous = progress[exerciseId];
  const streak = previous?.status === "resolved" ? previous.streak + 1 : 1;
  if (streak >= 4) {
    return {
      ...progress,
      [exerciseId]: { status: "learned", nextReviewAt: null, streak: 4 },
    };
  }
  const interval = streak === 1 ? 3 : streak === 2 ? 7 : 21;
  const next = new Date(now);
  next.setUTCDate(next.getUTCDate() + interval);
  return {
    ...progress,
    [exerciseId]: {
      status: "resolved",
      nextReviewAt: next.toISOString(),
      streak: streak as 1 | 2 | 3,
    },
  };
}

export function isErrorDue(progress: ErrorReviewProgress, exerciseId: string, now = new Date()): boolean {
  const state = progress[exerciseId];
  if (!state) return true;
  if (state.status === "learned") return false;
  return new Date(state.nextReviewAt).getTime() <= now.getTime();
}
