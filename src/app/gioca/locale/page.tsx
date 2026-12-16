import type { Metadata } from "next";
import { GameScreen } from "@/features/game";

export const metadata: Metadata = {
  title: "Partita locale | Chess Studio",
  description: "Gioca a scacchi in due sullo stesso dispositivo.",
};

export default function LocalGamePage() {
  return <GameScreen mode="local" />;
}
