import type { Metadata } from "next";
import { AnalysisScreen } from "@/features/analysis";

export const metadata: Metadata = {
  title: "Analisi | Chess Studio",
  description: "Rivedi una partita con valutazioni e navigazione mossa per mossa.",
};

export default function AnalysisPage() {
  return <AnalysisScreen />;
}
