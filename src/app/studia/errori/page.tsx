import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { ErrorsPage } from "@/features/study/errors-page";
import { extractErrorExercises, type GameWithAnalysis } from "@/features/study/error-training";
import type { PlyAnalysis } from "@/lib/review";

export const metadata: Metadata = {
  title: "Errori | Chess Studio",
};

export default async function StudiaErroriPage() {
  if (!isSupabaseConfigured()) redirect("/accedi?next=/studia/errori");
  const supabase = await createSupabaseServerClient();
  if (!supabase) redirect("/accedi?next=/studia/errori");
  const { data: userResult, error: userError } = await supabase.auth.getUser();
  if (userError || !userResult.user) redirect("/accedi?next=/studia/errori");

  const { data: games } = await supabase
    .from("games")
    .select("id,client_game_id,pgn,user_color,played_at")
    .order("played_at", { ascending: false })
    .limit(1000);
  const validGames = games ?? [];
  const ids = validGames.map((game) => game.id);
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
  const inputs: GameWithAnalysis[] = validGames.flatMap((game) =>
    (game.user_color === "w" || game.user_color === "b") && typeof game.pgn === "string"
      ? [{
          id: game.id,
          clientGameId: game.client_game_id,
          pgn: game.pgn,
          userColor: game.user_color,
          analyses: analysisByGame.get(game.id) ?? {},
        }]
      : [],
  );
  const exercises = extractErrorExercises(inputs);

  return (
    <ErrorsPage
      userId={userResult.user.id}
      exercises={exercises}
    />
  );
}
