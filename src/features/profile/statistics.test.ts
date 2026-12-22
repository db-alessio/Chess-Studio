import { describe, expect, it } from "vitest";
import { calculateProfileStatistics } from "./statistics";

describe("calculateProfileStatistics", () => {
  it("counts totals, modes and outcomes with a user color", () => {
    const statistics = calculateProfileStatistics([
      { mode: "bot", result: "1-0", user_color: "w" },
      { mode: "bot", result: "0-1", user_color: "w" },
      { mode: "instructor", result: "1/2-1/2", user_color: "b" },
      { mode: "local", result: "1-0", user_color: "w" },
      { mode: "import", result: "0-1", user_color: null },
    ]);

    expect(statistics.total).toBe(5);
    expect(statistics.modes).toEqual({ bot: 2, instructor: 1, local: 1, import: 1 });
    expect(statistics).toMatchObject({ wins: 1, draws: 1, losses: 1 });
  });

  it("returns empty statistics", () => {
    expect(calculateProfileStatistics([])).toEqual({
      total: 0,
      modes: { bot: 0, instructor: 0, local: 0, import: 0 },
      wins: 0,
      draws: 0,
      losses: 0,
    });
  });
});
