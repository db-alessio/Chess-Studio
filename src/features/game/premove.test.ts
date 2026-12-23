import { describe, expect, it } from "vitest";
import { Chess } from "chess.js";
import { createPremove, executePremove } from "./premove";

describe("premoves", () => {
  it("creates one premove only for the player's piece while the opponent moves", () => {
    const game = new Chess();
    game.move("e4");
    expect(createPremove(game, "g1", "f3", "w")).toEqual({ from: "g1", to: "f3" });
    expect(createPremove(game, "e7", "e5", "w")).toBeNull();
  });

  it("executes a premove automatically as queen promotion when legal", () => {
    const game = new Chess("7k/P7/8/8/8/8/8/K7 w - - 0 1");
    expect(executePremove(game, { from: "a7", to: "a8" })).toEqual({ from: "a7", to: "a8", promotion: "q" });
  });

  it("returns null when the premove is illegal", () => {
    const game = new Chess();
    expect(executePremove(game, { from: "e2", to: "e5" })).toBeNull();
  });
});
