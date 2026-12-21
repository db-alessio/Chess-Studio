import { describe, expect, it } from "vitest";
import { GAME_MODES, getGameMode } from "./game-modes";

describe("game modes", () => {
  it("has unique ids", () => {
    expect(new Set(GAME_MODES.map((mode) => mode.id)).size).toBe(GAME_MODES.length);
  });

  it("has unique available hrefs", () => {
    const hrefs = GAME_MODES.flatMap((mode) => mode.href ? [mode.href] : []);
    expect(new Set(hrefs).size).toBe(hrefs.length);
  });

  it("keeps human games away from engine-only routes", () => {
    for (const mode of GAME_MODES.filter((item) => item.againstHuman)) {
      expect(mode.href).not.toBe("/gioca/istruttore");
      expect(mode.href).not.toBe("/gioca/bot");
    }
  });

  it("returns a registered mode", () => {
    expect(getGameMode("bot").title).toBe("Contro il bot");
  });
});
