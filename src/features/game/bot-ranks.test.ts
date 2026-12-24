import { describe, expect, it } from "vitest";
import { botRankForElo } from "./bot-ranks";

describe("botRankForElo", () => {
  it("assegna tutte le fasce ai nuovi confini", () => {
    expect(botRankForElo(799)).toBe("neofita");
    expect(botRankForElo(800)).toBe("principiante");
    expect(botRankForElo(1199)).toBe("principiante");
    expect(botRankForElo(1200)).toBe("intermedio");
    expect(botRankForElo(1599)).toBe("intermedio");
    expect(botRankForElo(1600)).toBe("avanzato");
    expect(botRankForElo(1999)).toBe("avanzato");
    expect(botRankForElo(2000)).toBe("esperto");
    expect(botRankForElo(2399)).toBe("esperto");
    expect(botRankForElo(2400)).toBe("maestri");
  });
});
