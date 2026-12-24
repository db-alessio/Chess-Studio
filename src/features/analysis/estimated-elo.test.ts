import { describe, expect, it } from "vitest";
import {
  estimateEloFromPrecision,
  estimateExpectedPrecision,
  estimatePerformanceElo,
} from "./estimated-elo";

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

describe("estimatePerformanceElo", () => {
  it("interpolates the precision expected at a known Elo", () => {
    expect(estimateExpectedPrecision(600)).toBe(50);
    expect(estimateExpectedPrecision(1000)).toBe(65);
    expect(estimateExpectedPrecision(1200)).toBe(70);
    expect(estimateExpectedPrecision(2800)).toBe(97);
  });

  it("adjusts a known Elo and clamps the result by 400 points", () => {
    expect(estimatePerformanceElo(1000, 65, 10)).toBe(1000);
    expect(estimatePerformanceElo(1000, 100, 10)).toBe(1400);
    expect(estimatePerformanceElo(1000, 0, 10)).toBe(600);
  });

  it("requires known Elo and at least ten non-book moves", () => {
    expect(estimatePerformanceElo(null, 80, 10)).toBeNull();
    expect(estimatePerformanceElo(1000, 80, 9)).toBeNull();
  });

  it("never estimates above 1400 for a bot Elo of 1000", () => {
    for (let precision = 0; precision <= 100; precision += 1) {
      const estimate = estimatePerformanceElo(1000, precision, 10);
      expect(estimate).not.toBeNull();
      expect(estimate!).toBeLessThanOrEqual(1400);
    }
  });
});
