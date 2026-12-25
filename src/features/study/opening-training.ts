import type { Opening } from "@/lib/chess";
import { z } from "zod";

export const openingProgressSchema = z.record(z.string(), z.object({
  completed: z.boolean(),
  attempts: z.number().int().nonnegative(),
  lastAttemptAt: z.string(),
}));

export type OpeningProgress = z.infer<typeof openingProgressSchema>;

export type TrainingJudgement =
  | { kind: "wrong" }
  | { kind: "correct"; step: number }
  | { kind: "complete"; step: number };

export function cleanSan(san: string): string {
  return san.replace(/[+#!?]/g, "");
}

export function judgeTrainingMove(
  opening: Opening,
  step: number,
  candidateSan: string,
): TrainingJudgement {
  const expected = opening.moves[step];
  if (!expected) return { kind: "complete", step };
  if (cleanSan(candidateSan) !== cleanSan(expected)) return { kind: "wrong" };
  const nextStep = step + 1;
  return nextStep >= opening.moves.length
    ? { kind: "complete", step: nextStep }
    : { kind: "correct", step: nextStep };
}

export function getOpeningAppMove(
  opening: Opening,
  step: number,
  playerSide: "w" | "b",
): string | null {
  if (step >= opening.moves.length) return null;
  const appSide = playerSide === "w" ? "b" : "w";
  const moveSide = step % 2 === 0 ? "w" : "b";
  return moveSide === appSide ? opening.moves[step] : null;
}
