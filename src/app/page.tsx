import type { Metadata } from "next";
import { HomePage } from "@/features/home";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { gameRowSchema } from "@/features/history";
import type { GameRow } from "@/features/history/outcome";
import { calculateStreak } from "@/features/progress";

export const metadata: Metadata = {
  title: "Home | Chess Studio",
  description: "Scegli come giocare e migliora la tua partita a scacchi.",
};

export default async function Home() {
  let lastGame: GameRow | null = null;
  let games: GameRow[] = [];
  let isAuthenticated = false;
  let displayName: string | null = null;
  let activityDays: string[] = [];
  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    if (supabase) {
      const { data: userResult } = await supabase.auth.getUser();
      if (userResult.user) {
        isAuthenticated = true;
        const metadata = userResult.user.user_metadata as Record<string, unknown>;
        const possibleName = [metadata.display_name, metadata.full_name, metadata.name]
          .find((value): value is string => typeof value === "string" && value.trim().length > 0);
        displayName = possibleName?.trim() || userResult.user.email?.split("@")[0] || null;

        const { data } = await supabase
          .from("games")
          .select("*")
          .order("played_at", { ascending: false })
          .order("id", { ascending: false })
          .limit(1000);
        games = (data ?? [])
          .map((row) => gameRowSchema.safeParse(row))
          .filter((parsed) => parsed.success)
          .map((parsed) => parsed.data);
        lastGame = games[0] ?? null;

        const { data: activityRows } = await supabase
          .from("activity_days")
          .select("day")
          .order("day", { ascending: true });
        activityDays = (activityRows ?? []).map((row) => row.day);
      }
    }
  }
  return (
    <HomePage
      lastGame={lastGame}
      games={games}
      isAuthenticated={isAuthenticated}
      displayName={displayName}
      streak={isAuthenticated ? calculateStreak(activityDays) : null}
    />
  );
}
