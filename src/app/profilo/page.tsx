import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { ProfilePage, calculateProfileStatistics } from "@/features/profile";
import type { StatisticsGame } from "@/features/profile/statistics";
import { estimateChessStudioElo, type EloGame } from "@/features/game/evil";
import { calculateStreak } from "@/features/progress";

export const metadata: Metadata = {
  title: "Profilo | Chess Studio",
};

export default async function ProfiloPage() {
  if (!isSupabaseConfigured()) {
    return (
      <main className="profile-page">
        <p>Accesso e profilo non sono configurati su questo ambiente.</p>
      </main>
    );
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return (
      <main className="profile-page">
        <p>Accesso e profilo non sono configurati su questo ambiente.</p>
      </main>
    );
  }

  const { data: userResult, error: userError } = await supabase.auth.getUser();
  if (userError || !userResult.user) redirect("/accedi?next=%2Fprofilo");
  const user = userResult.user;
  const metadataName = user.user_metadata?.display_name;
  const displayName = typeof metadataName === "string" ? metadataName : "";

  const rows: StatisticsGame[] = [];
  let statisticsError = false;
  for (let page = 0; page < 100; page += 1) {
    const from = page * 1000;
    const to = from + 999;
    const { data, error } = await supabase
      .from("games")
      .select("mode,result,user_color")
      .order("played_at", { ascending: false })
      .order("id", { ascending: false })
      .range(from, to);
    if (error) {
      statisticsError = true;
      break;
    }
    if (!data || data.length === 0) break;
    rows.push(...data as StatisticsGame[]);
    if (data.length < 1000) break;
  }

  const { data: eloRows } = await supabase
    .from("games")
    .select("result,user_color,opponent_elo,played_at")
    .order("played_at", { ascending: false })
    .limit(200);
  const eloGames: EloGame[] = (eloRows ?? []).flatMap((row) => {
    if (
      (row.user_color !== "w" && row.user_color !== "b")
      || row.opponent_elo === null
      || (row.result !== "1-0" && row.result !== "0-1" && row.result !== "1/2-1/2")
    ) return [];
    return [{
      playedAt: row.played_at,
      result: row.result,
      userColor: row.user_color,
      opponentElo: row.opponent_elo,
    }];
  });
  const evilEstimate = estimateChessStudioElo(eloGames);
  const { data: activityRows } = await supabase
    .from("activity_days")
    .select("day")
    .order("day", { ascending: true });
  const streak = calculateStreak((activityRows ?? []).map((row) => row.day));

  return (
    <ProfilePage
      email={user.email ?? ""}
      displayName={displayName}
      userId={user.id}
      evilElo={evilEstimate.elo}
      eloProvisional={evilEstimate.provisional}
      eloValidCount={evilEstimate.validCount}
      statistics={calculateProfileStatistics(rows)}
      statisticsError={statisticsError}
      streak={streak}
    />
  );
}
