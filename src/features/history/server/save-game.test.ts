import { describe, expect, it } from "vitest";
import { saveGameWithClient, type SaveGameClient } from "./save-game";

const input = {
  clientGameId: "550e8400-e29b-41d4-a716-446655440000",
  mode: "local" as const,
  pgn: "1. f3 e5 2. g4 Qh4#",
  whiteName: "Bianco",
  blackName: "Nero",
};

function client(user: { id: string } | null, upsertError: unknown = null) {
  const rows = new Set<string>();
  const supabase: SaveGameClient = {
    auth: {
      getClaims: async () => ({ data: user ? { sub: user.id } : null }),
      getUser: async () => ({ data: { user } }),
    },
    from: () => ({
      upsert: async (row) => {
        rows.add(String(row.client_game_id));
        return { error: upsertError };
      },
    }),
  };
  return { supabase, rows: () => rows.size };
}

describe("saveGameWithClient", () => {
  it("returns not-signed-in", async () => {
    const fake = client(null);
    expect(await saveGameWithClient(input, fake.supabase)).toEqual({ ok: false, reason: "not-signed-in" });
  });
  it("makes one upsert for duplicate calls", async () => {
    const fake = client({ id: "11111111-1111-1111-1111-111111111111" });
    await saveGameWithClient(input, fake.supabase);
    await saveGameWithClient(input, fake.supabase);
    expect(fake.rows()).toBe(1);
  });
  it("returns a generic database error", async () => {
    const fake = client({ id: "11111111-1111-1111-1111-111111111111" }, new Error("secret"));
    expect(await saveGameWithClient(input, fake.supabase)).toEqual({ ok: false, reason: "database-error" });
  });
});
