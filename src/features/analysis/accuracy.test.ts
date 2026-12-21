import { describe, expect, it } from "vitest";
import { gameAccuracy, moveAccuracy } from "./accuracy";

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
});
