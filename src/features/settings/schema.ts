import { z } from "zod";
import { GUARD_DEFAULT, type GuardLevel } from "@/features/instructor/guard";
import { INSTRUCTOR_ELO_DEFAULT } from "@/features/instructor/personas";

export const themeSchema = z.enum(["dark", "light", "system"]);
export const boardSetSchema = z.enum(["classic", "green", "blue"]);

export const settingsSchema = z.object({
  theme: themeSchema.default("dark"),
  boardSet: boardSetSchema.default("classic"),
  coordinates: z.boolean().default(true),
  animations: z.boolean().default(true),
  botLevel: z.union([
    z.literal(1),
    z.literal(2),
    z.literal(3),
    z.literal(4),
    z.literal(5),
    z.literal(6),
  ]).default(3),
  instructorElo: z.number().int().min(600).max(2800).default(INSTRUCTOR_ELO_DEFAULT),
  guardLevel: z.enum(["off", "blunder", "mistake"]).default(GUARD_DEFAULT as GuardLevel),
});

export type AppSettings = z.infer<typeof settingsSchema>;
export type ThemePreference = AppSettings["theme"];
export type BoardSet = AppSettings["boardSet"];

export const DEFAULT_SETTINGS: AppSettings = {
  theme: "dark",
  boardSet: "classic",
  coordinates: true,
  animations: true,
  botLevel: 3,
  instructorElo: INSTRUCTOR_ELO_DEFAULT,
  guardLevel: GUARD_DEFAULT,
};

export function parseSettings(value: unknown): AppSettings {
  const parsed = settingsSchema.safeParse(value);
  return parsed.success ? parsed.data : { ...DEFAULT_SETTINGS };
}
