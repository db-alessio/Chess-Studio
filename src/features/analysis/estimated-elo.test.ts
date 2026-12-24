import { describe, expect, it } from "vitest";
import { estimateEloFromPrecision } from "./estimated-elo";

describe("estimateEloFromPrecision", () => {
  it("interpolates known precision points", () => {
    expect(estimateEloFromPrecision(50)).toBe(600);
    expect(estimateEloFromPrecision(65)).toBe(1000);
    expect(estimateEloFromPrecision(75)).toBe(1400);
    expect(estimateEloFromPrecision(97)).toBe(2800);
  });

  it("limits values to the supported Elo range", () => {
    expect(estimateEloFromPrecision(0)).toBe(600);
    expect(estimateEloFromPrecision(100)).toBe(2800);
  });
});
