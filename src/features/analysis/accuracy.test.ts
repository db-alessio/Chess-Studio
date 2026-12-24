import { describe, expect, it } from "vitest";
import { gameAccuracy, isAccuracyMoveEligible, moveAccuracy } from "./accuracy";

describe("accuracy", () => {
  it("is monotonic and bounded", () => {
    const values = [0, 0.01, 0.05, 0.1, 0.25, 0.5, 1].map(moveAccuracy);
    values.forEach((value) => {
      expect(value).toBeGreaterThanOrEqual(0);
      expect(value).toBeLessThanOrEqual(100);
    });
    for (let index = 1; index < values.length; index += 1) {
      expect(values[index]).toBeLessThanOrEqual(values[index - 1]!);
    }
  });

  it("gives maximum accuracy for no loss", () => {
    expect(moveAccuracy(0)).toBe(100);
  });

  it("returns null for an empty game", () => {
    expect(gameAccuracy([])).toBeNull();
  });

  it("averages move accuracies instead of averaging losses first", () => {
    const losses = [0, 0.5];
    const moveAverage = (moveAccuracy(0) + moveAccuracy(0.5)) / 2;
    expect(gameAccuracy(losses)).toBeCloseTo(moveAverage, 5);
  });

  it("excludes book moves and positions outside the 0.05–0.95 window", () => {
    expect(isAccuracyMoveEligible("book", 0.5)).toBe(false);
    expect(isAccuracyMoveEligible("best", 0.96)).toBe(false);
    expect(isAccuracyMoveEligible("mistake", 0.04)).toBe(false);
    expect(isAccuracyMoveEligible("mistake", 0.95)).toBe(true);
    expect(isAccuracyMoveEligible("mistake", 0.05)).toBe(true);
  });
});
