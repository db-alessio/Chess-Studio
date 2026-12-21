import { describe, expect, it } from "vitest";
import { RANK_INFO, getOpening, type MoveRank } from "@/lib/chess";
import { buildComment, buildRepertoireNote } from "./comments";
import type { InstructorTone } from "./personas";
import type { MoveReview } from "@/lib/review";

const review = (rank: MoveRank, ply = 0, bestSan: string | null = "Nf3"): MoveReview => ({
  ply,
  san: "e4",
  color: "w",
  rank,
  bestSan,
  ep: 0.5,
  loss: 0,
  repertoire: null,
});

describe("buildComment", () => {
  it("ha un commento per ogni grado, tono e variante, con la mossa dentro", () => {
    const tones: InstructorTone[] = ["warm", "coach", "strict"];
    for (const tone of tones) {
      for (const rank of Object.keys(RANK_INFO) as MoveRank[]) {
        for (const ply of [0, 1]) {
          const text = buildComment(tone, review(rank, ply));
          expect(text, `${tone}/${rank}/${ply}`).toContain("e4");
          expect(text).not.toContain("{");
        }
      }
    }
  });

  it("alterna le varianti in base alla semimossa", () => {
    expect(buildComment("warm", review("best", 0))).not.toBe(buildComment("warm", review("best", 1)));
  });

  it("indica la migliore solo per i gradi negativi", () => {
    expect(buildComment("coach", review("blunder"))).toContain("Nf3");
    expect(buildComment("coach", review("miss"))).toContain("Nf3");
    expect(buildComment("coach", review("best", 0, null))).not.toContain("Nf3");
    expect(buildComment("coach", review("blunder", 0, null))).not.toContain("Era meglio");
  });
});

describe("buildRepertoireNote", () => {
  const ruy = getOpening("ruy-lopez");

  it("è vuota senza nota o senza apertura", () => {
    expect(buildRepertoireNote("warm", null, ruy)).toBe("");
    expect(buildRepertoireNote("warm", { kind: "line", step: 1, total: 16, next: "e5" }, null)).toBe("");
  });

  it("descrive avanzamento, completamento e deviazioni", () => {
    expect(buildRepertoireNote("warm", { kind: "line", step: 3, total: 16, next: "Nc6" }, ruy)).toContain("3/16");
    expect(buildRepertoireNote("warm", { kind: "line", step: 16, total: 16, next: null }, ruy)).toContain("completata");
    expect(buildRepertoireNote("warm", { kind: "deviation", who: "you", expected: "Bb5" }, ruy)).toContain("Bb5");
    expect(buildRepertoireNote("warm", { kind: "deviation", who: "opponent", expected: "e5" }, ruy)).toContain("avversario");
  });
});
