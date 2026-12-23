import { describe, expect, it } from "vitest";
import { getOpening } from "@/lib/chess";
import { getPersonaForElo } from "./personas";
import { chooseRepertoireOpening, getRepertoireMove } from "./repertoire";

describe("instructor repertoire", () => {
  it("chooses the manual opening before the persona repertoire", () => {
    const persona = getPersonaForElo(800);
    expect(chooseRepertoireOpening(persona, "b", "sicilian-najdorf", () => 0)?.id)
      .toBe("sicilian-najdorf");
  });

  it("chooses randomly only from openings compatible with the bot color", () => {
    const persona = getPersonaForElo(2400);
    expect(chooseRepertoireOpening(persona, "w", "", () => 0)?.id).toBe("ruy-lopez");
    expect(chooseRepertoireOpening(persona, "b", "", () => 0.99)?.id).toBe("kings-indian");
  });

  it("returns the next line move only while the position matches", () => {
    const italian = getOpening("italian");
    expect(getRepertoireMove(italian, [], "w")).toEqual({ from: "e2", to: "e4" });
    expect(getRepertoireMove(italian, [
      { from: "e2", to: "e4" },
      { from: "e7", to: "e5" },
      { from: "g1", to: "f3" },
      { from: "b8", to: "c6" },
    ], "w")).toEqual({ from: "f1", to: "c4" });

    expect(getRepertoireMove(italian, [
      { from: "d2", to: "d4" },
    ], "b")).toBeNull();
  });
});
