"use server";

import { revalidatePath } from "next/cache";
import { parsePgn } from "@/lib/chess";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { saveGameInputSchema } from "../schemas";
import { deriveResult } from "./derive-result";

export type SaveGameResult =
  | { ok: true }
  | { ok: false; reason: "not-signed-in" | "invalid" | "not-finished" | "database-error" };

export interface SaveGameClient {
  auth: {
    getClaims: () => Promise<{ data: unknown }>;
    getUser: () => Promise<{ data: { user: { id: string } | null } }>;
  };
  from: (table: string) => {
    upsert: (
      row: Record<string, unknown>,
      options: { onConflict: string; ignoreDuplicates: boolean },
    ) => Promise<{ error: unknown | null }>;
  };
}

export async function saveGameWithClient(
  input: unknown,
  supabase: SaveGameClient,
): Promise<SaveGameResult> {
  const parsed = saveGameInputSchema.safeParse(input);
  if (!parsed.success) return { ok: false, reason: "invalid" };
  const claims = await supabase.auth.getClaims();
  if (!claims.data) return { ok: false, reason: "not-signed-in" };
  const user = await supabase.auth.getUser();
  if (!user.data.user) return { ok: false, reason: "not-signed-in" };
  const pgResult = parsePgn(parsed.data.pgn);
  if (!pgResult.ok) return { ok: false, reason: "invalid" };
  const derived = deriveResult(parsed.data.pgn, parsed.data);
  if ("error" in derived) return { ok: false, reason: "not-finished" };
  const { error } = await supabase.from("games").upsert({
    user_id: user.data.user.id,
    client_game_id: parsed.data.clientGameId,
    mode: parsed.data.mode,
    pgn: parsed.data.pgn,
    result: derived.result,
    termination: derived.termination,
    white_name: parsed.data.whiteName,
    black_name: parsed.data.blackName,
    user_color: parsed.data.userColor ?? null,
    opponent_elo: parsed.data.opponentElo ?? null,
    bot_level: parsed.data.botLevel ?? null,
    move_count: pgResult.moves.length,
  }, { onConflict: "user_id,client_game_id", ignoreDuplicates: true });
  return error ? { ok: false, reason: "database-error" } : { ok: true };
}

export async function saveGame(input: unknown): Promise<SaveGameResult> {
  if (!isSupabaseConfigured()) return { ok: false, reason: "not-signed-in" };
  const parsed = saveGameInputSchema.safeParse(input);
  if (!parsed.success) return { ok: false, reason: "invalid" };
  const supabase = await createSupabaseServerClient();
  if (!supabase) return { ok: false, reason: "not-signed-in" };
  const { data: claims } = await supabase.auth.getClaims();
  if (!claims) return { ok: false, reason: "not-signed-in" };
  const { data: userData } = await supabase.auth.getUser();
  if (!userData.user) return { ok: false, reason: "not-signed-in" };

  const pgResult = parsePgn(parsed.data.pgn);
  if (!pgResult.ok) return { ok: false, reason: "invalid" };
  const derived = deriveResult(parsed.data.pgn, parsed.data);
  if ("error" in derived) return { ok: false, reason: "not-finished" };

  const { error } = await supabase.from("games").upsert({
    user_id: userData.user.id,
    client_game_id: parsed.data.clientGameId,
    mode: parsed.data.mode,
    pgn: parsed.data.pgn,
    result: derived.result,
    termination: derived.termination,
    white_name: parsed.data.whiteName,
    black_name: parsed.data.blackName,
    user_color: parsed.data.userColor ?? null,
    opponent_elo: parsed.data.opponentElo ?? null,
    bot_level: parsed.data.botLevel ?? null,
    move_count: pgResult.moves.length,
  }, { onConflict: "user_id,client_game_id", ignoreDuplicates: true });

  if (error) {
    console.error("Database storico: inserimento fallito");
    return { ok: false, reason: "database-error" };
  }
  revalidatePath("/storico");
  revalidatePath("/");
  revalidatePath("/profilo");
  return { ok: true };
}
