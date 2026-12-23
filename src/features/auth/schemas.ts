import { z } from "zod";

export const authSchema = z.object({
  email: z.email("Inserisci un'email valida."),
  password: z.string().min(8, "La password deve contenere almeno 8 caratteri."),
});

export const displayNameSchema = z
  .string()
  .trim()
  .min(2, "Il nome visualizzato deve contenere almeno 2 caratteri.")
  .max(30, "Il nome visualizzato può contenere al massimo 30 caratteri.");

export const passwordChangeSchema = z.object({
  password: z.string().min(8, "La password deve contenere almeno 8 caratteri."),
});

export const resetPasswordEmailSchema = z.object({
  email: z.email("Inserisci un'email valida."),
});

export const newPasswordSchema = z.object({
  password: z.string().min(8, "La password deve contenere almeno 8 caratteri."),
  confirmation: z.string(),
}).refine((value) => value.password === value.confirmation, {
  path: ["confirmation"],
  message: "Le password non coincidono.",
});

export function isSafeRedirectPath(value: unknown): value is string {
  if (typeof value !== "string" || value.length === 0) return false;
  if (!value.startsWith("/") || value.startsWith("//")) return false;
  if (value.includes("\\") || /[\u0000-\u001F\u007F]/u.test(value)) return false;
  if (/^[a-zA-Z][a-zA-Z0-9+.-]*:/u.test(value)) return false;
  try {
    const resolved = new URL(value, "https://chess-studio.local");
    return resolved.origin === "https://chess-studio.local";
  } catch {
    return false;
  }
}

export function getSafeRedirectPath(value: unknown, fallback = "/"): string {
  return isSafeRedirectPath(value) ? value : fallback;
}
