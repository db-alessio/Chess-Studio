import { describe, expect, it } from "vitest";
import { applyMove, flagged, pause, remainingFor, resume, startClock } from "./clock";

describe("clock", () => {
  it("starts both colors and waits before counting down", () => {
    const state = startClock(60_000, 1_000, 100);
    expect(state.remaining).toEqual({ w: 60_000, b: 60_000 });
    expect(remainingFor(state, "w", 10_100)).toBe(50_000);
  });

  it("adds the increment to the moved player", () => {
    const state = applyMove(startClock(60_000, 1_000, 100), 10_100);
    expect(state.remaining.w).toBe(51_000);
    expect(state.remaining.b).toBe(60_000);
    expect(state.moving).toBe("b");
  });

  it("pauses and resumes without losing elapsed time", () => {
    const running = startClock(60_000, 0, 100);
    const paused = pause(running, 1_600);
    expect(paused.remaining.w).toBe(58_500);
    expect(resume(paused, 2_000).startedAt).toBe(2_000);
  });

  it("reports a flag when time reaches zero", () => {
    const state = startClock(1_000, 0, 100);
    expect(flagged(state, 1_100)).toBe("w");
  });
});
