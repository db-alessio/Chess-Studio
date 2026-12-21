import { z } from "zod";

export const authSchema = z.object({
  email: z.email("Inserisci un'email valida."),
  password: z.string().min(8, "La password deve contenere almeno 8 caratteri."),
});

export function isSafeRedirectPath(value: unknown): value is string {
  if (typeof value !== "string" || value.length === 0) return false;
  if (!value.startsWith("/") || value.startsWith("//")) return false;
  if (/^[a-zA-Z][a-zA-Z0-9+.-]*:/u.test(value)) return false;
  return true;
}
