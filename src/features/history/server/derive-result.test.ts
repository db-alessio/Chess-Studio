import { describe, expect, it } from "vitest";
import { deriveResult } from "./derive-result";
import type { SaveGameInput } from "../schemas";

const base: SaveGameInput = {
  clientGameId: "aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa",
  mode: "local",
  pgn: "*",
  whiteName: "Bianco",
  blackName: "Nero",
};

describe("deriveResult", () => {
  it("detects Fool's mate", () => {
    expect(deriveResult("1. f3 e5 2. g4 Qh4#", base)).toEqual({
      result: "0-1",
      termination: "checkmate",
    });
  });
  it("detects mate for White", () => {
    expect(deriveResult("1. e4 e5 2. Bc4 Nc6 3. Qh5 Nf6 4. Qxf7#", base)).toEqual({
      result: "1-0",
      termination: "checkmate",
    });
  });
  it("allows resignation", () => {
    expect(deriveResult("1. e4", { ...base, termination: "resignation", userColor: "w" })).toEqual({
      result: "0-1",
      termination: "resignation",
    });
  });
  it("uses the PGN result for a timeout win", () => {
    expect(deriveResult('[Result "1-0"]\n\n1. e4', { ...base, termination: "timeout", userColor: "w" })).toEqual({
      result: "1-0",
      termination: "timeout",
    });
  });
  it("uses the PGN result for a timeout draw", () => {
    expect(deriveResult('[Result "1/2-1/2"]\n\n1. e4', { ...base, termination: "timeout", userColor: "w" })).toEqual({
      result: "1/2-1/2",
      termination: "timeout",
    });
  });
  it("rejects an unfinished timeout PGN result", () => {
    expect(deriveResult('[Result "*"]\n\n1. e4', { ...base, termination: "timeout", userColor: "w" })).toEqual({
      error: "not-finished",
    });
  });
  it("rejects unfinished import", () => {
    expect(deriveResult("1. e4", { ...base, mode: "import" })).toEqual({ error: "import-not-finished" });
  });
  it("rejects unfinished normal PGN", () => {
    expect(deriveResult("1. e4", base)).toEqual({ error: "not-finished" });
  });
});
