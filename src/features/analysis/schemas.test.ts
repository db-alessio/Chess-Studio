import { describe, expect, it } from "vitest";
import {
  analysisHandoffSchema,
  gameAnalysisSchema,
  plyAnalysisDataSchema,
} from "./schemas";

describe("analysis schemas", () => {
  it("accepts handoff with an optional client game id", () => {
    expect(analysisHandoffSchema.safeParse({
      pgn: "1. e4 e5",
      whiteName: "Bianco",
      blackName: "Nero",
      client_game_id: "550e8400-e29b-41d4-a716-446655440000",
      createdAt: 1700000000000,
    }).success).toBe(true);
  });

  it("validates only PlyAnalysis engine data", () => {
    const data = {
      "0:e4": {
        before: [{ move: "e2e4", cp: 20, depth: 12 }],
        after: [{ move: "e7e5", cp: -20, depth: 12 }],
        terminal: null,
      },
    };
    expect(plyAnalysisDataSchema.safeParse(data).success).toBe(true);
    expect(gameAnalysisSchema.safeParse({ version: 1, depth: 12, data }).success).toBe(true);
  });

  it("rejects classified review fields in persisted data", () => {
    const parsed = plyAnalysisDataSchema.safeParse({
      "0:e4": {
        before: [{ move: "e2e4", cp: 20, depth: 12 }],
        after: [],
        terminal: null,
        rank: "excellent",
      },
    });
    expect(parsed.success).toBe(false);
  });
});
