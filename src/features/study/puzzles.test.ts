import { describe, expect, it } from "vitest";
import {
  judgePuzzleMove,
  puzzleSchema,
  puzzlesDataSchema,
  updatePuzzleElo,
  type Puzzle,
} from "./puzzles";

describe("puzzles format", () => {
  it("validates a puzzle and its UCI moves", () => {
    const puzzle = {
      id: "lichess-1",
      fen: "7k/5Q2/6K1/8/8/8/8/8 w - - 0 1",
      moves: ["h8g8", "f7f8"],
      rating: 1200,
      theme: "mateIn1",
      difficulty: "medium",
    } satisfies Puzzle;
    expect(puzzleSchema.safeParse(puzzle).success).toBe(true);
    expect(puzzlesDataSchema.safeParse({
      source: "https://database.lichess.org",
      puzzles: [puzzle],
    }).success).toBe(true);
  });

  it("rejects non-UCI and incomplete moves", () => {
    expect(puzzleSchema.safeParse({
      id: "bad",
      fen: "8/8/8/8/8/8/8/K6k w - - 0 1",
      moves: ["e4"],
      rating: 800,
      theme: "fork",
      difficulty: "easy",
    }).success).toBe(false);
  });
});

describe("puzzle Elo", () => {
  it("increases less when the puzzle is easier", () => {
    expect(updatePuzzleElo(1200, 1000, true)).toBeGreaterThan(1200);
    expect(updatePuzzleElo(1200, 1000, true)).toBeLessThan(updatePuzzleElo(1200, 1400, true));
  });

  it("decreases after a first-try miss", () => {
    expect(updatePuzzleElo(1200, 1200, false)).toBe(1188);
  });
});

describe("puzzle judgement", () => {
  const puzzle: Puzzle = {
    id: "mate",
    fen: "7k/5Q2/6K1/8/8/8/8/8 w - - 0 1",
    moves: ["h8g8", "f7f8"],
    rating: 1200,
    theme: "mateIn1",
    difficulty: "medium",
  };

  it("accepts any mate for mate themes", () => {
    expect(judgePuzzleMove(puzzle, 1, "f7g7", true)).toBe("correct");
  });

  it("requires the exact UCI move outside mate themes", () => {
    const fork = { ...puzzle, theme: "fork" as const };
    expect(judgePuzzleMove(fork, 1, "f7f8", false)).toBe("correct");
    expect(judgePuzzleMove(fork, 1, "f7g7", false)).toBe("wrong");
  });
});
