import { z } from "zod";
import { PGN_MAX_CHARS } from "@/lib/chess";

export const pgnInputSchema = z
  .string()
  .trim()
  .min(1, "Il PGN è vuoto.")
  .max(PGN_MAX_CHARS, "Il PGN è troppo lungo.");

export const analysisHandoffSchema = z.object({
  pgn: z.string().trim().min(1, "Il PGN è vuoto."),
  whiteName: z.string(),
  blackName: z.string(),
  createdAt: z.number(),
});
