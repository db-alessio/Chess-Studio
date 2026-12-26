import { existsSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { CHESS_BOTS } from "./bots";
import { GRANDMASTER_BOTS } from "./grandmasters";
import { SPECIAL_BOTS, getSpecialBabboBot } from "./special-bots";
import { PERSONAS } from "../instructor/personas";

describe("generated game avatars", () => {
  it("has an SVG for every bot, special bot, champion and instructor", () => {
    const ids = new Set<string>();
    for (const bot of CHESS_BOTS) ids.add(bot.id);
    for (const bot of SPECIAL_BOTS) {
      ids.add(
        bot.id === "wall"
          ? "muro"
          : bot.id === "exchanger"
            ? "cambista"
            : bot.id === "fog"
              ? "nebbia"
              : bot.id,
      );
    }
    ids.add(getSpecialBabboBot().id);
    for (const bot of GRANDMASTER_BOTS) ids.add(bot.id);
    for (const persona of PERSONAS) ids.add(persona.id);

    for (const id of ids) {
      expect(existsSync(join(process.cwd(), "public", "avatars", `${id}.svg`)), id).toBe(true);
    }
  });
});
