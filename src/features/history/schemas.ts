import { z } from "zod";
import { PGN_MAX_CHARS } from "@/lib/chess";

export const gameModeSchema = z.enum(["bot", "instructor", "local", "import"]);
export const resultSchema = z.enum(["1-0", "0-1", "1/2-1/2"]);

export const saveGameInputSchema = z.object({
  clientGameId: z.uuid("Identificativo partita non valido."),
  mode: gameModeSchema,
  pgn: z.string().trim().min(1).max(PGN_MAX_CHARS),
  whiteName: z.string().trim().min(1).max(60),
  blackName: z.string().trim().min(1).max(60),
  userColor: z.enum(["w", "b"]).optional(),
  botLevel: z.number().int().min(1).max(20).optional(),
  opponentElo: z.number().int().min(0).max(4000).optional(),
  termination: z.string().max(40).optional(),
});

export const gameRowSchema = z.object({
  id: z.uuid(),
  user_id: z.uuid(),
  client_game_id: z.uuid(),
  mode: gameModeSchema,
  pgn: z.string(),
  result: resultSchema,
  termination: z.string().nullable(),
  white_name: z.string(),
  black_name: z.string(),
  user_color: z.enum(["w", "b"]).nullable(),
  opponent_elo: z.number().nullable(),
  bot_level: z.number().nullable(),
  move_count: z.number().int().positive(),
  played_at: z.string(),
  created_at: z.string(),
  analysed: z.boolean().optional(),
});

export type SaveGameInput = z.infer<typeof saveGameInputSchema>;
