import type { Color } from "@/lib/chess";

export type ClockState = {
  remaining: Record<Color, number>;
  moving: Color;
  startedAt: number;
  running: boolean;
  incrementMs: number;
};

export function startClock(initialMs: number, incrementMs: number, now: number): ClockState {
  return {
    remaining: { w: initialMs, b: initialMs },
    moving: "w",
    startedAt: now,
    running: true,
    incrementMs,
  };
}

export function remainingFor(state: ClockState, color: Color, now: number): number {
  if (!state.running || state.moving !== color) return state.remaining[color];
  return Math.max(0, state.remaining[color] - Math.max(0, now - state.startedAt));
}

export function pause(state: ClockState, now: number): ClockState {
  if (!state.running) return state;
  const elapsed = Math.max(0, now - state.startedAt);
  return {
    ...state,
    remaining: {
      ...state.remaining,
      [state.moving]: Math.max(0, state.remaining[state.moving] - elapsed),
    },
    startedAt: now,
    running: false,
  };
}

export function resume(state: ClockState, now: number): ClockState {
  if (state.running) return state;
  return { ...state, startedAt: now, running: true };
}

export function applyMove(state: ClockState, now: number): ClockState {
  const elapsed = state.running ? Math.max(0, now - state.startedAt) : 0;
  const moved = state.moving;
  const remaining = Math.max(0, state.remaining[moved] - elapsed) + state.incrementMs;
  const next = moved === "w" ? "b" : "w";
  return {
    ...state,
    remaining: { ...state.remaining, [moved]: remaining },
    moving: next,
    startedAt: now,
    running: true,
  };
}

export function flagged(state: ClockState, now: number): Color | null {
  if (remainingFor(state, "w", now) === 0) return "w";
  if (remainingFor(state, "b", now) === 0) return "b";
  return null;
}

export type ClockSnapshot = {
  ply: number;
  state: ClockState;
};

export function createClockSnapshot(ply: number, state: ClockState): ClockSnapshot {
  return { ply, state: { ...state, remaining: { ...state.remaining } } };
}

export function restoreClockSnapshot(snapshot: ClockSnapshot, now: number): ClockState {
  return {
    ...snapshot.state,
    remaining: { ...snapshot.state.remaining },
    startedAt: now,
    running: snapshot.state.running,
  };
}
