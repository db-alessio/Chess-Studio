import { describe, expect, it } from "vitest";
import { RANK_INFO, getOpening, type MoveRank } from "@/lib/chess";
import { buildComment, buildRepertoireNote } from "./comments";
import type { InstructorTone } from "./personas";
import { getPersonaForElo, PERSONAS } from "./personas";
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
  it("ha un commento naturale per ogni grado e tono", () => {
    const tones: InstructorTone[] = ["warm", "coach", "strict"];
    for (const tone of tones) {
      for (const persona of PERSONAS.filter((candidate) => candidate.tone === tone)) {
        for (const rank of Object.keys(RANK_INFO) as MoveRank[]) {
          for (const ply of [0, 1]) {
            const text = buildComment(persona, review(rank, ply));
            expect(text, `${persona.id}/${rank}/${ply}`).not.toBe("");
            expect(text).not.toContain("{");
            expect(text).not.toContain("Nf3");
            expect(text).not.toContain("e4");
          }
        }
      }
    }
  });

  it("sceglie varianti deterministiche", () => {
    expect(buildComment(PERSONAS[0], review("best", 0))).toBe(buildComment(PERSONAS[0], review("best", 0)));
    expect(buildComment(getPersonaForElo(2200), review("mistake", 4))).not.toBe("");
  });

  it("non rivela mai la mossa migliore nel testo", () => {
    expect(buildComment(getPersonaForElo(2200), review("blunder"))).not.toMatch(/migliore|serviva|era meglio|Nf3/i);
    expect(buildComment(getPersonaForElo(2200), review("miss", 0, null))).not.toContain("Nf3");
  });
});

describe("buildRepertoireNote", () => {
  const ruy = getOpening("ruy-lopez");
  const persona = PERSONAS[0];

  it("è vuota senza nota o senza apertura", () => {
    expect(buildRepertoireNote(persona, null, ruy)).toBe("");
    expect(buildRepertoireNote(persona, { kind: "line", step: 1, total: 16, next: "e5" }, null)).toBe("");
  });

  it("descrive avanzamento, completamento e deviazioni", () => {
    expect(buildRepertoireNote(persona, { kind: "line", step: 3, total: 16, next: "Nc6" }, ruy)).toContain("3/16");
    expect(buildRepertoireNote(persona, { kind: "line", step: 16, total: 16, next: null }, ruy)).toContain("completata");
    expect(buildRepertoireNote(persona, { kind: "deviation", who: "you", expected: "Bb5" }, ruy)).not.toContain("Bb5");
    expect(buildRepertoireNote(persona, { kind: "deviation", who: "opponent", expected: "e5" }, ruy)).toContain("avversario");
  });
});
