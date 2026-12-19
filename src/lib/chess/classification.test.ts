import { describe, expect, it } from "vitest";
import {
  classifyMove,
  expectedPoints,
  scoreToExpectedPoints,
  steepness,
  type ClassifyInput,
} from "./index";

const base: ClassifyInput = {
  epBest: 0.6,
  epPlayed: 0.6,
  playedIsBest: true,
  isBook: false,
  isSacrifice: false,
  isTricky: false,
  opponentLastLoss: null,
};

const played = (epPlayed: number, extra: Partial<ClassifyInput> = {}) =>
  classifyMove({ ...base, playedIsBest: false, epPlayed, ...extra });

describe("expectedPoints", () => {
  it("vale 0.5 a parità e cresce con il vantaggio", () => {
    expect(expectedPoints(0, 1500)).toBeCloseTo(0.5);
    expect(expectedPoints(300, 1500)).toBeGreaterThan(0.7);
    expect(expectedPoints(-300, 1500)).toBeLessThan(0.3);
  });

  it("è più piatta a Elo basso: lo stesso vantaggio vale meno", () => {
    expect(steepness(600)).toBeLessThan(steepness(2800));
    expect(expectedPoints(200, 600)).toBeLessThan(expectedPoints(200, 2800));
  });

  it("gestisce i matti", () => {
    expect(scoreToExpectedPoints({ mate: 3 }, 1500)).toBe(1);
    expect(scoreToExpectedPoints({ mate: -2 }, 1500)).toBe(0);
  });
});

describe("classifyMove — soglie sui punti persi", () => {
  it("migliore ed eccellente", () => {
    expect(classifyMove(base)).toBe("best");
    expect(played(0.59)).toBe("excellent");
  });

  it("buona, imprecisione, errore, errore grave", () => {
    expect(played(0.6 - 0.03)).toBe("good");
    expect(played(0.6 - 0.07)).toBe("inaccuracy");
    expect(played(0.6 - 0.15)).toBe("mistake");
    expect(played(0.6 - 0.3)).toBe("blunder");
  });
});

describe("classifyMove — categorie speciali", () => {
  it("libro, ma non se la mossa è cattiva", () => {
    expect(played(0.58, { isBook: true })).toBe("book");
    expect(played(0.4, { isBook: true })).toBe("mistake");
  });

  it("geniale: sacrificio migliore, non già vinti e non in posizione cattiva", () => {
    expect(classifyMove({ ...base, isSacrifice: true, epSecond: 0.5 })).toBe("brilliant");
    expect(classifyMove({ ...base, epBest: 0.97, epPlayed: 0.97, isSacrifice: true, epSecond: 0.95 })).toBe("best");
    expect(classifyMove({ ...base, epBest: 0.3, epPlayed: 0.3, isSacrifice: true })).toBe("best");
  });

  it("ottima: mossa quasi obbligata", () => {
    expect(classifyMove({ ...base, epSecond: 0.3 })).toBe("great");
    expect(classifyMove({ ...base, epSecond: 0.55 })).toBe("best");
  });

  it("insidiosa: solo tra buona e imprecisione", () => {
    expect(played(0.6 - 0.03, { isTricky: true })).toBe("tricky");
    expect(played(0.6 - 0.07, { isTricky: true })).toBe("tricky");
    expect(played(0.6 - 0.15, { isTricky: true })).toBe("mistake");
    expect(classifyMove({ ...base, isTricky: true })).toBe("best");
  });

  it("occasione persa: l'avversario sbaglia, eri vincente e resti pari", () => {
    const miss = { epBest: 0.85, opponentLastLoss: 0.25 };
    expect(played(0.55, miss)).toBe("miss");
    expect(played(0.55, { ...miss, opponentLastLoss: 0.02 })).toBe("blunder");
    expect(played(0.7, miss)).toBe("mistake");
    expect(played(0.2, miss)).toBe("blunder");
  });
});
