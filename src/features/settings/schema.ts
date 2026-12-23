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
  engineElo: z.union([
    z.number().int().min(600).max(3150),
    z.literal("max"),
  ]).default(1500),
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
  engineElo: 1500,
  instructorElo: INSTRUCTOR_ELO_DEFAULT,
  guardLevel: GUARD_DEFAULT,
};

export function parseSettings(value: unknown): AppSettings {
  if (value && typeof value === "object" && "botLevel" in value && !("engineElo" in value)) {
    const legacy = value as { botLevel?: unknown };
    const eloByLevel: Record<number, number> = { 1: 600, 2: 900, 3: 1500, 4: 1800, 5: 2200, 6: 2800 };
    const level = typeof legacy.botLevel === "number" ? eloByLevel[legacy.botLevel] : undefined;
    const parsed = settingsSchema.safeParse({ ...(value as object), engineElo: level ?? 1500 });
    return parsed.success ? parsed.data : { ...DEFAULT_SETTINGS };
  }
  const parsed = settingsSchema.safeParse(value);
  return parsed.success ? parsed.data : { ...DEFAULT_SETTINGS };
}
