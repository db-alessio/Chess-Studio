import { describe, expect, it } from "vitest";
import { getOpening } from "@/lib/chess";
import { CHESS_BOTS, getBotById } from "./bots";

describe("chess bots", () => {
  it("has 28 sorted Elo bots with unique ids and countries", () => {
    expect(CHESS_BOTS).toHaveLength(28);
    expect(CHESS_BOTS[0].elo).toBe(100);
    expect(CHESS_BOTS.at(-1)?.elo).toBe(3100);
    const ids = new Set(CHESS_BOTS.map((bot) => bot.id));
    expect(ids.size).toBe(CHESS_BOTS.length);
    for (const [index, bot] of CHESS_BOTS.entries()) {
      if (index > 0) expect(bot.elo).toBeGreaterThan(CHESS_BOTS[index - 1].elo);
      expect(bot.country.trim()).not.toBe("");
      expect(bot.elo).toBeGreaterThanOrEqual(100);
      expect(bot.elo).toBeLessThanOrEqual(3100);
      if (bot.elo < 600) expect(bot.repertoire).toEqual({ w: [], b: [] });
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
