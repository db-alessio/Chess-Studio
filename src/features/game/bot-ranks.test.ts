import { describe, expect, it } from "vitest";
import { BOT_RANKS, botRankForElo } from "./bot-ranks";
import { CHESS_BOTS } from "./bots";

describe("botRankForElo", () => {
  it("assegna tutte le fasce ai nuovi confini", () => {
    expect(botRankForElo(699)).toBe("neofita");
    expect(botRankForElo(700)).toBe("principiante");
    expect(botRankForElo(1199)).toBe("principiante");
    expect(botRankForElo(1200)).toBe("intermedio");
    expect(botRankForElo(1599)).toBe("intermedio");
    expect(botRankForElo(1600)).toBe("avanzato");
    expect(botRankForElo(1999)).toBe("avanzato");
    expect(botRankForElo(2000)).toBe("esperto");
    expect(botRankForElo(2399)).toBe("esperto");
    expect(botRankForElo(2400)).toBe("maestri");
    expect(botRankForElo(2799)).toBe("maestri");
    expect(botRankForElo(2800)).toBe("gran-maestri");
  });

  it("has exactly four bots in every Elo category", () => {
    for (const rank of BOT_RANKS) {
      const count = CHESS_BOTS.filter((bot) => botRankForElo(bot.elo) === rank.id).length;
      expect(count, rank.label).toBe(4);
    }
  });
});
