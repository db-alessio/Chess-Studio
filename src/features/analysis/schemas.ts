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
  client_game_id: z.uuid().optional(),
  createdAt: z.number(),
});

export const engineLineSchema = z.strictObject({
  move: z.string().regex(/^[a-h][1-8][a-h][1-8][qrbn]?$/),
  cp: z.number().finite().optional(),
  mate: z.number().int().optional(),
  depth: z.number().int().positive(),
});

export const plyAnalysisSchema = z.strictObject({
  before: z.array(engineLineSchema).max(2),
  after: z.array(engineLineSchema).max(2),
  terminal: z.enum(["checkmate", "draw"]).nullable(),
});

export const plyAnalysisDataSchema = z.record(z.string(), plyAnalysisSchema);

export const gameAnalysisSchema = z.object({
  version: z.number().int().positive(),
  depth: z.number().int().positive(),
  data: plyAnalysisDataSchema,
});
