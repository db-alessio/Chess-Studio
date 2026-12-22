import type { Metadata } from "next";
import { HomePage } from "@/features/home";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { gameRowSchema } from "@/features/history";
import type { GameRow } from "@/features/history/outcome";

export const metadata: Metadata = {
  title: "Home | Chess Studio",
  description: "Scegli come giocare e migliora la tua partita a scacchi.",
};

export default async function Home() {
  let lastGame: GameRow | null = null;
  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    if (supabase) {
      const { data: claims } = await supabase.auth.getClaims();
      if (claims) {
        const { data } = await supabase
          .from("games")
          .select("*")
          .order("played_at", { ascending: false })
          .order("id", { ascending: false })
          .limit(1)
          .maybeSingle();
        const parsed = gameRowSchema.safeParse(data);
        if (parsed.success) lastGame = parsed.data;
      }
    }
  }
  return <HomePage lastGame={lastGame} />;
}
