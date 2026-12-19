import type { Metadata } from "next";
import { BotGameScreen } from "@/features/game";

export const metadata: Metadata = {
  title: "Gioca contro il bot | Chess Studio",
  description: "Scegli il tuo colore e il livello, poi gioca a scacchi contro Stockfish.",
};

export default function BotGamePage() {
  return <BotGameScreen mode="bot" />;
}
