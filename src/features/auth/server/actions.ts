"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import {
  authSchema,
  displayNameSchema,
  isSafeRedirectPath,
  passwordChangeSchema,
  resetPasswordEmailSchema,
  newPasswordSchema,
} from "../schemas";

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

export async function updateDisplayName(input: unknown): Promise<AuthActionResult> {
  if (!isSupabaseConfigured()) return { ok: false, reason: "Supabase non è configurato." };
  const parsed = displayNameSchema.safeParse(input);
  if (!parsed.success) return { ok: false, reason: parsed.error.issues[0]?.message ?? "Nome non valido." };
  const supabase = await createSupabaseServerClient();
  if (!supabase) return { ok: false, reason: "Supabase non è configurato." };
  const { data: userResult, error: userError } = await supabase.auth.getUser();
  if (userError || !userResult.user) return { ok: false, reason: "Devi effettuare l'accesso." };
  const { error } = await supabase.auth.updateUser({
    data: { display_name: parsed.data },
  });
  if (error) return { ok: false, reason: "Impossibile salvare il nome visualizzato." };
  revalidatePath("/profilo", "layout");
  return { ok: true };
}

export async function changePassword(input: unknown): Promise<AuthActionResult> {
  if (!isSupabaseConfigured()) return { ok: false, reason: "Supabase non è configurato." };
  const parsed = passwordChangeSchema.safeParse(input);
  if (!parsed.success) return { ok: false, reason: parsed.error.issues[0]?.message ?? "Password non valida." };
  const supabase = await createSupabaseServerClient();
  if (!supabase) return { ok: false, reason: "Supabase non è configurato." };
  const { data: userResult, error: userError } = await supabase.auth.getUser();
  if (userError || !userResult.user) return { ok: false, reason: "Devi effettuare l'accesso." };
  const { error } = await supabase.auth.updateUser({ password: parsed.data.password });
  if (error) return { ok: false, reason: "Impossibile aggiornare la password." };
  return { ok: true };
}

export async function resetPassword(input: unknown): Promise<AuthActionResult> {
  if (!isSupabaseConfigured()) return { ok: true };
  const parsed = resetPasswordEmailSchema.safeParse(input);
  if (!parsed.success) return { ok: true };
  const supabase = await createSupabaseServerClient();
  if (!supabase) return { ok: true };
  const headerStore = await headers();
  const host = headerStore.get("x-forwarded-host") ?? headerStore.get("host");
  const protocol = headerStore.get("x-forwarded-proto") ?? "http";
  if (host) {
    await supabase.auth.resetPasswordForEmail(parsed.data.email, {
      redirectTo: `${protocol}://${host}/auth/callback?next=/nuova-password`,
    });
  }
  return { ok: true };
}

export async function updatePassword(input: unknown): Promise<AuthActionResult> {
  if (!isSupabaseConfigured()) return { ok: false, reason: "Supabase non è configurato." };
  const parsed = newPasswordSchema.safeParse(input);
  if (!parsed.success) return { ok: false, reason: parsed.error.issues[0]?.message ?? "Password non valida." };
  const supabase = await createSupabaseServerClient();
  if (!supabase) return { ok: false, reason: "Supabase non è configurato." };
  const { data: userResult, error: userError } = await supabase.auth.getUser();
  if (userError || !userResult.user) {
    return { ok: false, reason: "Il link è scaduto o non è valido. Richiedi un nuovo reset." };
  }
  const { error } = await supabase.auth.updateUser({ password: parsed.data.password });
  if (error) return { ok: false, reason: "Impossibile aggiornare la password." };
  revalidatePath("/", "layout");
  redirect("/");
}
