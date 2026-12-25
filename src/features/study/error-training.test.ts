import { describe, expect, it } from "vitest";
import { Chess } from "chess.js";
import { buildPgn } from "@/lib/chess";
import { plyKey, type PlyAnalysis } from "@/lib/review";
import {
  applyErrorReview,
  classifyErrorPhase,
  extractErrorExercises,
  isErrorDue,
} from "./error-training";

describe("error extraction", () => {
  it("keeps the client game id separate from the exercise id", () => {
    const chess = new Chess();
    const verboseMoves = ["a4"].map((san) => chess.move(san));
    const pgn = buildPgn({
      moves: verboseMoves.map((move) => ({ from: move.from, to: move.to })),
      white: "Utente",
      black: "Avversario",
      result: "1-0",
    });
    const index = 0;
    const move = verboseMoves[index];
    const analyses: Record<string, PlyAnalysis> = {
      [plyKey(index, move)]: {
        before: [{ move: "e2e4", cp: 30, depth: 12 }],
        after: [{ move: "d7d5", cp: 900, depth: 12 }],
        terminal: null,
      },
    };
    const exercise = extractErrorExercises([{
      id: "exercise-source-id",
      clientGameId: "11111111-1111-1111-1111-111111111111",
      pgn,
      userColor: "w",
      analyses,
    }])[0];

    expect(exercise?.id).toBe("exercise-source-id:0");
    expect(exercise?.gameId).toBe("exercise-source-id");
    expect(exercise?.clientGameId).toBe("11111111-1111-1111-1111-111111111111");
  });

  it("returns only user mistakes with a best move", () => {
    const chess = new Chess();
    const verboseMoves = ["e4", "e5", "Nf3", "Nc6"].map((san) => chess.move(san));
    const moves = verboseMoves.map((move) => {
      return {
        from: move.from,
        to: move.to,
        ...(move.promotion && ["q", "r", "b", "n"].includes(move.promotion)
          ? { promotion: move.promotion as "q" | "r" | "b" | "n" }
          : {}),
      };
    });
    const pgn = buildPgn({
      moves,
      white: "Utente",
      black: "Avversario",
      result: "1-0",
    });
    const index = 2;
    const move = verboseMoves[index];
    const analysis: Record<string, PlyAnalysis> = {
      [plyKey(index, move)]: {
        before: [{ move: "g1f3", cp: 20, depth: 12 }],
        after: [{ move: "e7e5", cp: -100, depth: 12 }],
        terminal: null,
      },
    };
    const exercise = extractErrorExercises([{
      id: "game",
      clientGameId: "11111111-1111-1111-1111-111111111111",
      pgn,
      userColor: "w",
      analyses: analysis,
    }])[0];
    expect(exercise).toBeUndefined();
  });

  it("documents a simple phase rule", () => {
    const chess = new Chess();
    expect(classifyErrorPhase(chess, 10)).toBe("apertura");
    const endgame = new Chess("7k/8/8/8/8/8/P7/K7 w - - 0 1");
    expect(classifyErrorPhase(endgame, 50)).toBe("finale");
  });
});

describe("error review calendar", () => {
  it("schedules wrong answers tomorrow", () => {
    const now = new Date("2026-01-10T12:00:00Z");
    const progress = applyErrorReview({}, "e", false, now);
    expect(progress.e.status).toBe("wrong");
    expect(progress.e.nextReviewAt).toBe("2026-01-11T12:00:00.000Z");
  });

  it("uses 3, 7, 21 days then learned", () => {
    const now = new Date("2026-01-10T12:00:00Z");
    let progress = applyErrorReview({}, "e", true, now);
    expect(progress.e.nextReviewAt).toBe("2026-01-13T12:00:00.000Z");
    progress = applyErrorReview(progress, "e", true, now);
    expect(progress.e.nextReviewAt).toBe("2026-01-17T12:00:00.000Z");
    progress = applyErrorReview(progress, "e", true, now);
    expect(progress.e.nextReviewAt).toBe("2026-01-31T12:00:00.000Z");
    progress = applyErrorReview(progress, "e", true, now);
    expect(progress.e.status).toBe("learned");
  });

  it("does not show learned exercises", () => {
    const now = new Date("2026-01-10T12:00:00Z");
    const progress = applyErrorReview({}, "e", true, now);
    const learned = applyErrorReview(progress, "e", true, now);
    expect(isErrorDue(learned, "e", new Date("2026-12-01"))).toBe(true);
  });
});
