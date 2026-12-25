import { describe, expect, it } from "vitest";
import { ELO_MAX } from "@/lib/chess";
import { BOT_ELO_MIN, ENGINE_ELO_MAX, strengthForElo, strengthForLevel, strengthForMaximum, UCI_ELO_MIN } from "./bot-strength";

describe("bot strength", () => {
  it("uses the beginner profile from Elo 100 through Elo 599", () => {
    expect(BOT_ELO_MIN).toBe(100);
    expect(strengthForElo(100)).toEqual({
      uciOptions: { "UCI_LimitStrength": false, "Skill Level": 0 },
      limits: { depth: 1, movetime: 200 },
      randomChance: 0.85,
      thinkDelayMs: 650,
    });
    expect(strengthForElo(600).randomChance).toBe(0.35);
    expect(strengthForElo(599).randomChance).toBeCloseTo(0.351);
  });
  it("is monotonic across the Elo range", () => {
    let previousSkill = -1;
    let previousDepth = 0;
    let previousMovetime = -1;
    let previousRandom = 1;
    let previousDelay = -1;

    for (let elo = BOT_ELO_MIN; elo <= ELO_MAX; elo += 25) {
      const strength = strengthForElo(elo);
      const skill = Number(strength.uciOptions["Skill Level"] ?? 20);
      const depth = strength.limits.depth ?? 0;
      const movetime = strength.limits.movetime ?? 0;
      expect(skill).toBeGreaterThanOrEqual(previousSkill);
      if (elo < UCI_ELO_MIN) {
        expect(depth).toBeGreaterThanOrEqual(previousDepth);
        previousDepth = depth;
      }
      expect(movetime).toBeGreaterThanOrEqual(previousMovetime);
      expect(strength.randomChance).toBeLessThanOrEqual(previousRandom);
      expect(strength.thinkDelayMs).toBeGreaterThanOrEqual(previousDelay);
      previousSkill = skill;
      previousDepth = depth;
      previousMovetime = movetime;
      previousRandom = strength.randomChance;
      previousDelay = strength.thinkDelayMs;
    }
  });

  it("uses the real Stockfish limit-strength threshold", () => {
    expect(strengthForElo(UCI_ELO_MIN - 1).uciOptions["UCI_LimitStrength"]).toBe(false);
    expect(strengthForElo(UCI_ELO_MIN).uciOptions["UCI_LimitStrength"]).toBe(true);
  });

  it("always produces positive integer search values", () => {
    for (let elo = BOT_ELO_MIN; elo <= ELO_MAX; elo += 50) {
      const strength = strengthForElo(elo);
      if (strength.limits.depth !== undefined) {
        expect(Number.isInteger(strength.limits.depth)).toBe(true);
        expect(strength.limits.depth).toBeGreaterThan(0);
      }
      if (strength.limits.movetime !== undefined) {
        expect(Number.isInteger(strength.limits.movetime)).toBe(true);
        expect(strength.limits.movetime).toBeGreaterThan(0);
      }
      expect(strength.thinkDelayMs).toBeGreaterThan(0);
      expect(strength.randomChance).toBeGreaterThanOrEqual(0);
      expect(strength.randomChance).toBeLessThanOrEqual(1);
    }
  });

  it("matches level 3 values", () => {
    expect(strengthForLevel(3)).toEqual({
      uciOptions: { "UCI_LimitStrength": false, "Skill Level": 7 },
      limits: { depth: 6, movetime: 460 },
      randomChance: 0.06,
      thinkDelayMs: 830,
    });
  });

  it("clamps UCI Elo to the verified range", () => {
    expect(Number(strengthForElo(5000).uciOptions["UCI_Elo"])).toBe(ENGINE_ELO_MAX);
  });

  it("supports the requested engine Elo boundaries and maximum mode", () => {
    expect(strengthForElo(600).uciOptions["UCI_LimitStrength"]).toBe(false);
    expect(Number(strengthForElo(1320).uciOptions["UCI_Elo"])).toBe(1320);
    expect(Number(strengthForElo(2800).uciOptions["UCI_Elo"])).toBe(2800);
    expect(Number(strengthForElo(3150).uciOptions["UCI_Elo"])).toBe(3150);
    expect(strengthForMaximum().uciOptions["UCI_LimitStrength"]).toBe(false);
    expect(strengthForElo("max")).toEqual(strengthForMaximum());
  });
});
