import { describe, expect, it } from "vitest";
import { getGuardState, type GuardInput } from "./guard";
import type { MoveReview } from "@/lib/review";

const review = (rank: MoveReview["rank"]): MoveReview => ({
  ply: 4,
  san: "Nf6",
  color: "b",
  rank,
  bestSan: "d6",
  ep: 0.3,
  loss: 0.5,
  repertoire: null,
});

const base: GuardInput = {
  enabled: true,
  level: "blunder",
  engineError: false,
  moveCount: 5,
  lastKey: "4:fen",
  lastReview: review("blunder"),
  acknowledged: new Set(),
};

describe("getGuardState", () => {
  it("segnala un errore grave", () => {
    expect(getGuardState(base)).toEqual({ status: "flagged", review: review("blunder") });
  });

  it("aspetta l'analisi prima di sbloccare", () => {
    expect(getGuardState({ ...base, lastReview: null })).toEqual({ status: "checking" });
    expect(getGuardState({ ...base, lastReview: undefined })).toEqual({ status: "checking" });
  });

  it("al livello 'errori gravi' lascia passare errori e imprecisioni", () => {
    expect(getGuardState({ ...base, lastReview: review("mistake") })).toEqual({ status: "idle" });
    expect(getGuardState({ ...base, lastReview: review("inaccuracy") })).toEqual({ status: "idle" });
  });

  it("al livello 'anche errori' ferma errori e occasioni perse", () => {
    for (const rank of ["mistake", "miss", "blunder"] as const) {
      expect(getGuardState({ ...base, level: "mistake", lastReview: review(rank) }).status).toBe("flagged");
    }
    expect(getGuardState({ ...base, level: "mistake", lastReview: review("inaccuracy") }).status).toBe("idle");
  });

  it("non ferma mai le mosse buone", () => {
    for (const rank of ["brilliant", "great", "best", "excellent", "good", "book", "tricky"] as const) {
      expect(getGuardState({ ...base, level: "mistake", lastReview: review(rank) }).status).toBe("idle");
    }
  });

  it("rispetta 'gioca comunque' e 'salta'", () => {
    expect(getGuardState({ ...base, acknowledged: new Set(["4:fen"]) }).status).toBe("idle");
    expect(getGuardState({ ...base, lastReview: null, acknowledged: new Set(["4:fen"]) }).status).toBe("idle");
  });

  it("si disattiva da spenta, senza mosse o con il motore in errore", () => {
    expect(getGuardState({ ...base, enabled: false }).status).toBe("idle");
    expect(getGuardState({ ...base, level: "off" }).status).toBe("idle");
    expect(getGuardState({ ...base, moveCount: 0, lastKey: null }).status).toBe("idle");
    expect(getGuardState({ ...base, engineError: true, lastReview: null }).status).toBe("idle");
  });
});
