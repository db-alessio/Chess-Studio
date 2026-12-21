"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { authSchema, isSafeRedirectPath } from "../schemas";

export type AuthActionResult = { ok: true } | { ok: false; reason: string };

export async function signIn(input: unknown, nextPath = "/"): Promise<AuthActionResult> {
  if (!isSupabaseConfigured()) return { ok: false, reason: "Supabase non è configurato." };
  const parsed = authSchema.safeParse(input);
  if (!parsed.success) return { ok: false, reason: parsed.error.issues[0]?.message ?? "Dati non validi." };
  const supabase = await createSupabaseServerClient();
  if (!supabase) return { ok: false, reason: "Supabase non è configurato." };
  const { error } = await supabase.auth.signInWithPassword(parsed.data);
  if (error) return { ok: false, reason: "Email o password non corretti." };
  const safeNext = isSafeRedirectPath(nextPath) ? nextPath : "/";
  revalidatePath("/", "layout");
  redirect(safeNext);
}

export async function signUp(input: unknown): Promise<{ ok: true; confirmation: boolean } | { ok: false; reason: string }> {
  if (!isSupabaseConfigured()) return { ok: false, reason: "Supabase non è configurato." };
  const parsed = authSchema.safeParse(input);
  if (!parsed.success) return { ok: false, reason: parsed.error.issues[0]?.message ?? "Dati non validi." };
  const supabase = await createSupabaseServerClient();
  if (!supabase) return { ok: false, reason: "Supabase non è configurato." };
  const { data, error } = await supabase.auth.signUp(parsed.data);
  if (error) {
    return {
      ok: false,
      reason: error.message.toLowerCase().includes("already")
        ? "Esiste già un account con questa email."
        : "Non è stato possibile creare l'account.",
    };
  }
  return { ok: true, confirmation: data.session === null };
}

export async function signOut(): Promise<void> {
  const supabase = await createSupabaseServerClient();
  if (supabase) await supabase.auth.signOut();
  revalidatePath("/", "layout");
  redirect("/");
}
