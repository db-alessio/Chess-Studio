import { describe, expect, it } from "vitest";
import { getOpening } from "@/lib/chess";
import { getOpeningAppMove, judgeTrainingMove } from "./opening-training";

describe("opening training", () => {
  it("accepts the line move and completes the last move", () => {
    const italian = getOpening("italian")!;
    expect(judgeTrainingMove(italian, 0, "e4")).toEqual({ kind: "correct", step: 1 });
    expect(judgeTrainingMove(italian, italian.moves.length - 1, italian.moves.at(-1)!))
      .toEqual({ kind: "complete", step: italian.moves.length });
  });

  it("rejects a different SAN", () => {
    const italian = getOpening("italian")!;
    expect(judgeTrainingMove(italian, 0, "d4")).toEqual({ kind: "wrong" });
  });

  it("returns app replies only for the app color", () => {
    const italian = getOpening("italian")!;
    expect(getOpeningAppMove(italian, 0, "w")).toBeNull();
    expect(getOpeningAppMove(italian, 1, "w")).toBe("e5");

    const sicilian = getOpening("sicilian-najdorf")!;
    expect(getOpeningAppMove(sicilian, 0, "b")).toBe("e4");
    expect(getOpeningAppMove(sicilian, 1, "b")).toBeNull();
  });
});
