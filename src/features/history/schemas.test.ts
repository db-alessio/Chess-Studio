import { describe, expect, it } from "vitest";
import { gameRowSchema, saveGameInputSchema } from "./schemas";

describe("history schemas", () => {
  it("accepts valid save input", () => {
    expect(saveGameInputSchema.safeParse({
      clientGameId: "550e8400-e29b-41d4-a716-446655440000",
      mode: "local",
      pgn: "1. e4",
      whiteName: "Bianco",
      blackName: "Nero",
    }).success).toBe(true);
  });
  it("rejects invalid row", () => {
    expect(gameRowSchema.safeParse({ id: "bad" }).success).toBe(false);
  });
});
