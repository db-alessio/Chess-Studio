import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { ProfilePage, calculateProfileStatistics } from "@/features/profile";
import type { StatisticsGame } from "@/features/profile/statistics";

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

  return (
    <ProfilePage
      email={user.email ?? ""}
      displayName={displayName}
      statistics={calculateProfileStatistics(rows)}
      statisticsError={statisticsError}
    />
  );
}
