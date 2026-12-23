import { z } from "zod";

export const PUZZLE_THEMES = [
  "fork",
  "pin",
  "skewer",
  "discoveredAttack",
  "mateIn1",
  "mateIn2",
] as const;

export type PuzzleTheme = typeof PUZZLE_THEMES[number];
export type PuzzleDifficulty = "easy" | "medium" | "hard";

export const puzzleSchema = z.object({
  id: z.string().min(1),
  fen: z.string().min(1),
  moves: z.array(z.string().regex(/^[a-h][1-8][a-h][1-8][qrbn]?$/)).min(2),
  rating: z.number().int().positive(),
  theme: z.enum(PUZZLE_THEMES),
  difficulty: z.enum(["easy", "medium", "hard"]),
});

export const puzzlesDataSchema = z.object({
  source: z.string().min(1),
  puzzles: z.array(puzzleSchema),
});

export type Puzzle = z.infer<typeof puzzleSchema>;

export const puzzleProgressSchema = z.object({
  elo: z.number().int().min(400).max(3000),
  solvedIds: z.array(z.string()),
});

export type PuzzleProgress = z.infer<typeof puzzleProgressSchema>;

export function updatePuzzleElo(
  currentElo: number,
  puzzleRating: number,
  solved: boolean,
): number {
  const expected = 1 / (1 + Math.pow(10, (puzzleRating - currentElo) / 400));
  const score = solved ? 1 : 0;
  const next = currentElo + 24 * (score - expected);
  return Math.max(400, Math.min(3000, Math.round(next)));
}

export function judgePuzzleMove(
  puzzle: Puzzle,
  solutionIndex: number,
  candidateUci: string,
  candidateIsCheckmate: boolean,
): "correct" | "wrong" {
  const mateTheme = puzzle.theme === "mateIn1" || puzzle.theme === "mateIn2";
  if (mateTheme && candidateIsCheckmate) return "correct";
  return candidateUci === puzzle.moves[solutionIndex] ? "correct" : "wrong";
}
