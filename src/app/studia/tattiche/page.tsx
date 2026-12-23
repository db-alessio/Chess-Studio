import type { Metadata } from "next";
import { PuzzlesPage } from "@/features/study/puzzles-page";

export const metadata: Metadata = {
  title: "Tattiche | Studia | Chess Studio",
};

export default function TattichePage() {
  return <PuzzlesPage />;
}
