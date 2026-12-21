"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";

export async function deleteGame(input: unknown): Promise<{ ok: true } | { ok: false }> {
  const id = z.uuid().safeParse(input);
  if (!id.success || !isSupabaseConfigured()) return { ok: false };
  const supabase = await createSupabaseServerClient();
  if (!supabase) return { ok: false };
  const { data: claims } = await supabase.auth.getClaims();
  if (!claims) return { ok: false };
  const { error } = await supabase.from("games").delete().eq("id", id.data);
  if (error) return { ok: false };
  revalidatePath("/storico");
  return { ok: true };
}
