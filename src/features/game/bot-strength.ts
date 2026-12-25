import { ELO_MIN } from "@/lib/chess";

export interface BotStrength {
  uciOptions: Record<string, string | number | boolean>;
  limits: { depth?: number; movetime?: number };
  randomChance: number;
  thinkDelayMs: number;
}

// Verificato con lo script Node temporaneo: Stockfish 19 Lite risponde
// "option name UCI_Elo type spin default 1320 min 1320 max 3190".
export const UCI_ELO_MIN = 1320;
export const UCI_ELO_MAX = 3190;
export const BOT_ELO_MIN = 100;
export const ENGINE_ELO_MIN = 600;
export const ENGINE_ELO_MAX = 3150;

export type BotLevel = 1 | 2 | 3 | 4 | 5 | 6;

export function strengthForMaximum(): BotStrength {
  return strengthForElo("max");
}

export function strengthForLevel(level: BotLevel): BotStrength {
  const configs: Record<BotLevel, Omit<BotStrength, "thinkDelayMs"> & { thinkDelayMs: number }> = {
    1: { uciOptions: { "UCI_LimitStrength": false, "Skill Level": 0 }, limits: { depth: 3, movetime: 240 }, randomChance: 0.32, thinkDelayMs: 650 },
    2: { uciOptions: { "UCI_LimitStrength": false, "Skill Level": 3 }, limits: { depth: 4, movetime: 320 }, randomChance: 0.16, thinkDelayMs: 740 },
    3: { uciOptions: { "UCI_LimitStrength": false, "Skill Level": 7 }, limits: { depth: 6, movetime: 460 }, randomChance: 0.06, thinkDelayMs: 830 },
    4: { uciOptions: { "UCI_LimitStrength": false, "Skill Level": 11 }, limits: { depth: 8, movetime: 620 }, randomChance: 0, thinkDelayMs: 920 },
    5: { uciOptions: { "UCI_LimitStrength": false, "Skill Level": 15 }, limits: { depth: 10, movetime: 820 }, randomChance: 0, thinkDelayMs: 1010 },
    6: { uciOptions: { "UCI_LimitStrength": false, "Skill Level": 20 }, limits: { depth: 12, movetime: 1050 }, randomChance: 0, thinkDelayMs: 1100 },
  };
  return configs[level];
}

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

export function strengthForElo(elo: number | "max"): BotStrength {
  if (elo === "max") {
    return {
      uciOptions: { "UCI_LimitStrength": false },
      limits: { depth: 20, movetime: 1200 },
      randomChance: 0,
      thinkDelayMs: 1100,
    };
  }

  const clamped = clamp(Math.round(elo), BOT_ELO_MIN, ENGINE_ELO_MAX);

  if (clamped < ENGINE_ELO_MIN) {
    const ratio = (clamped - BOT_ELO_MIN) / (ENGINE_ELO_MIN - BOT_ELO_MIN);
    return {
      uciOptions: { "UCI_LimitStrength": false, "Skill Level": 0 },
      limits: { depth: 1, movetime: 200 },
      randomChance: 0.85 - ratio * 0.50,
      thinkDelayMs: 650,
    };
  }

  if (clamped >= UCI_ELO_MIN) {
    const ratio = (clamped - UCI_ELO_MIN) / (UCI_ELO_MAX - UCI_ELO_MIN);
    const movetime = 300 + Math.round(ratio * 600);
    const engineElo = clamp(clamped, UCI_ELO_MIN, UCI_ELO_MAX);
    return {
      uciOptions: {
        "UCI_LimitStrength": true,
        "UCI_Elo": engineElo,
      },
      limits: { movetime },
      randomChance: 0,
      thinkDelayMs: 830 + Math.round(ratio * 120),
    };
  }

  const ratio = clamp((clamped - ELO_MIN) / (UCI_ELO_MIN - ELO_MIN), 0, 1);
  const skill = Math.round(ratio * 6);
  const depth = 1 + Math.round(ratio * 2);
  const randomChance = 0.35 - ratio * 0.27;
  return {
    uciOptions: {
      "UCI_LimitStrength": false,
      "Skill Level": skill,
    },
    limits: { depth, movetime: 200 },
    randomChance,
    thinkDelayMs: 650 + Math.round(ratio * 180),
  };
}
