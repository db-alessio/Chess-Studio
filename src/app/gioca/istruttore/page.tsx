import type { Metadata } from "next";
import { BotGameScreen } from "@/features/game";

export const metadata: Metadata = {
  title: "Istruttore | Chess Studio",
  description: "Gioca con l'istruttore e ricevi commenti su ogni mossa.",
};

export default function InstructorGamePage() {
  return <BotGameScreen mode="instructor" />;
}
