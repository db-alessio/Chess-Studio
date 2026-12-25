import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { z } from "zod";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { gameRowSchema } from "@/features/history";
import { HistoryScreen } from "@/features/history/components/history-screen";

export const metadata: Metadata = {
  title: "Storico | Chess Studio",
};

export default async function StoricoPage({
  searchParams,
}: {
  searchParams: Promise<{ modo?: string; cursor?: string }>;
}) {
  if (!isSupabaseConfigured()) {
    return <main className="history-page"><p>Accesso e storico non sono configurati su questo ambiente.</p></main>;
  }
  const supabase = await createSupabaseServerClient();
  if (!supabase) return <main className="history-page"><p>Accesso e storico non sono configurati su questo ambiente.</p></main>;
  const { data: claims } = await supabase.auth.getClaims();
  if (!claims) redirect("/accedi?next=%2Fstorico");

  const params = await searchParams;
  const modeResult = z.enum(["bot", "instructor", "local", "import"]).safeParse(params.modo);
  const mode = modeResult.success ? modeResult.data : "";
  let query = supabase
    .from("games")
    .select("*")
    .order("played_at", { ascending: false })
    .order("id", { ascending: false })
    .limit(21);
  if (mode) query = query.eq("mode", mode);
  if (params.cursor) query = query.lt("played_at", params.cursor);

  const { data, error } = await query;
  if (error) return <main className="history-page"><p role="alert">Storico non disponibile.</p></main>;
  const validRows = (data ?? []).slice(0, 20).flatMap((row) => {
    const parsed = gameRowSchema.safeParse(row);
    if (!parsed.success) {
      console.error("Riga dello storico malformata");
      return [];
    }
    return [parsed.data];
  });
  const gameIds = validRows.map((row) => row.id);
  if (gameIds.length > 0) {
    const { data: analyses } = await supabase
      .from("game_analyses")
      .select("game_id")
      .in("game_id", gameIds);
    const analysedIds = new Set((analyses ?? []).map((analysis) => analysis.game_id));
    validRows.forEach((row) => {
      row.analysed = analysedIds.has(row.id);
    });
  }
  const nextCursor = data && data.length > 20
    ? (data[19] as { played_at?: string }).played_at ?? null
    : null;
  return <HistoryScreen rows={validRows} nextCursor={nextCursor} mode={mode} />;
}
