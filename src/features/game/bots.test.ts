import { describe, expect, it } from "vitest";
import { getOpening } from "@/lib/chess";
import { CHESS_BOTS, getBotById } from "./bots";

describe("chess bots", () => {
  it("has eight fixed Elo bots with existing opening ids", () => {
    expect(CHESS_BOTS).toHaveLength(8);
    for (const bot of CHESS_BOTS) {
      expect(bot.elo).toBeGreaterThanOrEqual(600);
      expect(bot.elo).toBeLessThanOrEqual(2500);
      for (const id of [...bot.repertoire.w, ...bot.repertoire.b]) {
        expect(getOpening(id), `${bot.id}/${id}`).not.toBeNull();
      }
    }
  });

  it("provides three variants for every bot event", () => {
    for (const bot of CHESS_BOTS) {
      for (const variants of Object.values(bot.phrases)) {
        expect(variants).toHaveLength(3);
        for (const phrase of variants) expect(phrase.trim()).not.toBe("");
      }
    }
  });

  it("falls back to Pino for unknown ids", () => {
    expect(getBotById("unknown").id).toBe("pino");
  });
});
