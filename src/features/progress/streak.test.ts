import { describe, expect, it } from "vitest";
import { calculateStreak } from "./streak";

describe("calculateStreak", () => {
  it("returns zero with no valid days", () => {
    expect(calculateStreak([], new Date("2026-06-10T12:00:00Z"))).toEqual({
      current: 0,
      best: 0,
      status: "spenta",
    });
  });

  it("counts today as current and active", () => {
    expect(calculateStreak(["2026-06-10", "2026-06-09"], new Date("2026-06-10T12:00:00Z")))
      .toEqual({ current: 2, best: 2, status: "accesa" });
  });

  it("keeps yesterday's streak in da-salvare", () => {
    expect(calculateStreak(["2026-06-09", "2026-06-08"], new Date("2026-06-10T12:00:00Z")))
      .toEqual({ current: 2, best: 2, status: "da-salvare" });
  });

  it("does not bridge a one-day gap", () => {
    expect(calculateStreak(["2026-06-10", "2026-06-08"], new Date("2026-06-12T12:00:00Z")))
      .toEqual({ current: 0, best: 1, status: "spenta" });
  });

  it("handles month and year boundaries", () => {
    expect(calculateStreak(
      ["2025-12-30", "2025-12-31", "2026-01-01", "2026-01-02"],
      new Date("2026-01-02T12:00:00Z"),
    ).current).toBe(4);
  });

  it("uses Europe/Rome across daylight-saving time", () => {
    expect(calculateStreak(
      ["2026-03-28", "2026-03-29", "2026-03-30"],
      new Date("2026-03-30T10:00:00Z"),
    )).toEqual({ current: 3, best: 3, status: "accesa" });
  });

  it("uses the Italian calendar near midnight", () => {
    expect(calculateStreak(
      ["2026-06-09"],
      new Date("2026-06-09T21:30:00Z"),
    ).status).toBe("accesa");

    expect(calculateStreak(
      ["2026-06-09"],
      new Date("2026-06-09T22:30:00Z"),
    ).status).toBe("da-salvare");

    expect(calculateStreak(
      ["2026-06-09"],
      new Date("2026-06-11T21:30:00Z"),
    ).status).toBe("spenta");
  });
});
