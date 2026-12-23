import { describe, expect, it } from "vitest";
import { buildPgn } from "@/lib/chess";
import {
  calculateColorResults,
  calculateEloTimeline,
  calculateOpeningResults,
  filterByDays,
} from "./progress";

describe("progress calculations", () => {
  it("filters 30 and 90 days", () => {
    const rows = [
      { playedAt: "2026-01-01" },
      { playedAt: "2026-02-20" },
    ];
    expect(filterByDays(rows, "30", new Date("2026-03-01")).map((row) => row.playedAt)).toEqual(["2026-02-20"]);
    expect(filterByDays(rows, "90", new Date("2026-03-01"))).toHaveLength(2);
  });

  it("calculates Elo over time", () => {
    const points = calculateEloTimeline([
      { playedAt: "2026-01-01", result: "1-0", userColor: "w", opponentElo: 1200 },
      { playedAt: "2026-01-02", result: "0-1", userColor: "w", opponentElo: 1200 },
    ]);
    expect(points).toHaveLength(2);
  });

  it("calculates wins draws losses by color", () => {
    expect(calculateColorResults([
      { playedAt: "2026-01-01", result: "1-0", userColor: "w" },
      { playedAt: "2026-01-02", result: "1/2-1/2", userColor: "b" },
      { playedAt: "2026-01-03", result: "0-1", userColor: "b" },
    ])).toEqual({
      white: { wins: 1, draws: 0, losses: 0 },
      black: { wins: 1, draws: 1, losses: 0 },
    });
  });

  it("groups unrecognized PGN into Altre", () => {
    const pgn = buildPgn({
      moves: [{ from: "e2", to: "e4" }],
      white: "Utente",
      black: "Avversario",
      result: "1-0",
    });
    expect(calculateOpeningResults([
      { playedAt: "2026-01-01", result: "1-0", userColor: "w", pgn },
    ])[0].name).toBe("Altre");
  });
});
