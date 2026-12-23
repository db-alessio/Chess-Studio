"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { parsePgn } from "@/lib/chess";
import { plyKey, type PlyAnalysis, ANALYSIS_DEPTH } from "@/lib/review";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { gameAnalysisSchema, plyAnalysisDataSchema } from "../schemas";

const ANALYSIS_VERSION = 1;

const loadInputSchema = z.object({
  clientGameId: z.uuid(),
  pgn: z.string().min(1).max(100000),
});

const saveInputSchema = z.object({
  clientGameId: z.uuid(),
  pgn: z.string().min(1).max(100000),
  version: z.number().int().positive(),
  depth: z.number().int().positive(),
  data: plyAnalysisDataSchema,
});

function movesMatch(savedPgn: string, suppliedPgn: string): boolean {
  const saved = parsePgn(savedPgn);
  const supplied = parsePgn(suppliedPgn);
  if (!saved.ok || !supplied.ok || saved.moves.length !== supplied.moves.length) return false;
  return saved.moves.every((move, index) => {
    const other = supplied.moves[index];
    return other
      && move.color === other.color
      && move.from === other.from
      && move.to === other.to
      && move.promotion === other.promotion
      && move.after === other.after;
  });
}

async function findOwnedGame(clientGameId: string) {
  if (!isSupabaseConfigured()) return null;
  const supabase = await createSupabaseServerClient();
  if (!supabase) return null;
  const { data: claims } = await supabase.auth.getClaims();
  if (!claims) return null;
  const { data: userData } = await supabase.auth.getUser();
  if (!userData.user) return null;
  const { data: game, error } = await supabase
    .from("games")
    .select("id,pgn,user_id")
    .eq("client_game_id", clientGameId)
    .eq("user_id", userData.user.id)
    .maybeSingle();
  if (error || !game) return null;
  return { supabase, userId: userData.user.id, game };
}

export type LoadGameAnalysisResult =
  | { ok: true; data: Record<string, PlyAnalysis> | null }
  | { ok: false; reason: "unavailable" | "invalid" };

export async function loadGameAnalysis(input: unknown): Promise<LoadGameAnalysisResult> {
  const parsed = loadInputSchema.safeParse(input);
  if (!parsed.success) return { ok: false, reason: "invalid" };
  const found = await findOwnedGame(parsed.data.clientGameId);
  if (!found) return { ok: false, reason: "unavailable" };
  if (!movesMatch(found.game.pgn, parsed.data.pgn)) {
    return { ok: false, reason: "invalid" };
  }

  const { data, error } = await found.supabase
    .from("game_analyses")
    .select("version,depth,data")
    .eq("game_id", found.game.id)
    .maybeSingle();
  if (error) return { ok: false, reason: "unavailable" };
  if (!data) return { ok: true, data: null };
  const validated = gameAnalysisSchema.safeParse(data);
  if (!validated.success) return { ok: true, data: null };
  if (validated.data.version !== ANALYSIS_VERSION || validated.data.depth !== ANALYSIS_DEPTH) {
    return { ok: true, data: null };
  }
  return { ok: true, data: validated.data.data as Record<string, PlyAnalysis> };
}

export type SaveGameAnalysisResult =
  | { ok: true }
  | { ok: false; reason: "unavailable" | "invalid" | "database-error" };

export async function saveGameAnalysis(input: unknown): Promise<SaveGameAnalysisResult> {
  const parsed = saveInputSchema.safeParse(input);
  if (!parsed.success) return { ok: false, reason: "invalid" };
  if (parsed.data.version !== ANALYSIS_VERSION || parsed.data.depth !== ANALYSIS_DEPTH) {
    return { ok: false, reason: "invalid" };
  }
  const found = await findOwnedGame(parsed.data.clientGameId);
  if (!found) return { ok: false, reason: "unavailable" };
  if (!movesMatch(found.game.pgn, parsed.data.pgn)) {
    return { ok: false, reason: "invalid" };
  }

  const savedPgn = parsePgn(found.game.pgn);
  if (!savedPgn.ok) return { ok: false, reason: "invalid" };
  for (const key of Object.keys(parsed.data.data)) {
    const match = /^(\d+):/.exec(key);
    const index = match ? Number(match[1]) : -1;
    const move = savedPgn.moves[index];
    if (!move || key !== plyKey(index, move)) return { ok: false, reason: "invalid" };
  }

  const { error } = await found.supabase
    .from("game_analyses")
    .upsert({
      game_id: found.game.id,
      user_id: found.userId,
      version: parsed.data.version,
      depth: parsed.data.depth,
      data: parsed.data.data,
      updated_at: new Date().toISOString(),
    }, { onConflict: "game_id" });
  if (error) {
    console.error("Database analisi: salvataggio fallito");
    return { ok: false, reason: "database-error" };
  }
  revalidatePath("/storico");
  revalidatePath("/analisi");
  return { ok: true };
}
