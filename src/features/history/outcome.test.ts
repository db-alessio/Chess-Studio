import { describe, expect, it } from "vitest";
import { exportFileName, userOutcome, type GameRow } from "./outcome";

const row: GameRow = {
  id: "12345678-1234-1234-1234-123456789abc",
  user_id: "aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa",
  client_game_id: "bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb",
  mode: "local",
  pgn: "1. e4",
  result: "1-0",
  termination: "checkmate",
  white_name: "Bianco",
  black_name: "Nero",
  user_color: "w",
  opponent_elo: null,
  bot_level: null,
  move_count: 1,
  played_at: "2026-12-21T12:00:00.000Z",
  created_at: "2026-12-21T12:00:00.000Z",
};

describe("history outcome", () => {
  it("computes White outcome", () => {
    expect(userOutcome(row)).toBe("Vittoria");
  });
  it("computes draw", () => {
    expect(userOutcome({ ...row, result: "1/2-1/2" })).toBe("Patta");
  });
  it("builds export filename", () => {
    expect(exportFileName(row)).toBe("chess-studio-2026-12-21-12345678.pgn");
  });
});
