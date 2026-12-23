import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { ProgressPage } from "@/features/progress/progress-page";
import type { PlyAnalysis } from "@/lib/review";

export const metadata: Metadata = {
  title: "Progressi | Chess Studio",
};

export default async function ProgressiPage() {
  if (!isSupabaseConfigured()) redirect("/accedi?next=/progressi");
  const supabase = await createSupabaseServerClient();
  if (!supabase) redirect("/accedi?next=/progressi");
  const { data: userResult, error } = await supabase.auth.getUser();
  if (error || !userResult.user) redirect("/accedi?next=/progressi");

  const { data: games } = await supabase
    .from("games")
    .select("id,pgn,result,user_color,opponent_elo,played_at")
    .order("played_at", { ascending: false })
    .limit(1000);
  const rows = games ?? [];
  const ids = rows.map((row) => row.id);
  const { data: analyses } = ids.length
    ? await supabase
        .from("game_analyses")
        .select("game_id,data")
        .in("game_id", ids)
    : { data: [] };
  const analysisByGame = new Map(
    (analyses ?? []).map((row) => [
      row.game_id,
      (row.data ?? {}) as unknown as Record<string, PlyAnalysis>,
    ]),
  );

  return (
    <ProgressPage
      rows={rows.map((row) => ({
        id: row.id,
        pgn: row.pgn,
        result: row.result,
        userColor: row.user_color,
        opponentElo: row.opponent_elo,
        playedAt: row.played_at,
        analyses: analysisByGame.get(row.id) ?? {},
      }))}
    />
  );
}
