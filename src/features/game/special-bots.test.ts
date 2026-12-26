import { describe, expect, it } from "vitest";
import {
  chooseSpecialStyleMove,
  getAlienGambitMove,
  isSpecialBabboBotVisible,
  SPECIAL_BOTS,
} from "./special-bots";

describe("special bots", () => {
  it("defines four regular special bots plus a date-gated Babbo bot", () => {
    expect(SPECIAL_BOTS.map((bot) => bot.id)).toEqual(["alien", "wall", "kamikaze", "exchanger"]);
    expect(SPECIAL_BOTS.every((bot) => bot.phrases.greeting.length === 3)).toBe(true);
  });

  it("chooses style moves within the configured centipawn loss", () => {
    const wall = chooseSpecialStyleMove(
      [
        { move: "e1g1", cp: 20, depth: 8 },
        { move: "a2a3", cp: -140, depth: 8 },
      ],
      "wall",
      "r1bqk2r/pppp1ppp/2n2n2/2b1p3/2B1P3/2N2N2/PPPP1PPP/R1BQK2R w KQkq - 8 5",
    );
    expect(wall).toEqual({ from: "e1", to: "g1" });

    const exchanger = chooseSpecialStyleMove(
      [
        { move: "d1d8", cp: -20, depth: 8 },
        { move: "d1d2", cp: 0, depth: 8 },
      ],
      "exchanger",
      "3qk3/8/8/8/8/8/8/3QK3 w - - 0 1",
    );
    expect(exchanger?.from).toBe("d1");
    expect(exchanger?.to).toBe("d8");

    const kamikaze = chooseSpecialStyleMove(
      [
        { move: "g1f3", cp: 0, depth: 8 },
        { move: "g1h3", cp: -300, depth: 8 },
      ],
      "kamikaze",
      "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1",
    );
    expect(kamikaze).toEqual({ from: "g1", to: "f3" });
  });

  it("shows Babbo Scacco only from December 8 through January 6", () => {
    expect(isSpecialBabboBotVisible(new Date("2026-12-07T12:00:00"))).toBe(false);
    expect(isSpecialBabboBotVisible(new Date("2026-12-08T12:00:00"))).toBe(true);
    expect(isSpecialBabboBotVisible(new Date("2026-12-31T12:00:00"))).toBe(true);
    expect(isSpecialBabboBotVisible(new Date("2027-01-06T12:00:00"))).toBe(true);
    expect(isSpecialBabboBotVisible(new Date("2027-01-07T12:00:00"))).toBe(false);
  });

  it("replays the Alien Gambit and stops replaying after a deviation", () => {
    expect(getAlienGambitMove([])).toEqual({ from: "e2", to: "e4" });
    expect(getAlienGambitMove([
      { from: "e2", to: "e4" },
      { from: "c7", to: "c6" },
      { from: "d2", to: "d4" },
      { from: "d7", to: "d5" },
      { from: "b1", to: "c3" },
      { from: "d5", to: "e4" },
    ])).toEqual({ from: "c3", to: "e4" });
    expect(getAlienGambitMove([
      { from: "e2", to: "e4" },
      { from: "e7", to: "e5" },
    ])).toBeNull();
  });
});
