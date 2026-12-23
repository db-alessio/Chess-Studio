import type { Metadata } from "next";
import { EndgamesPage } from "@/features/study/endgames-page";

export const metadata: Metadata = {
  title: "Finali | Studia | Chess Studio",
};

export default function FinaliPage() {
  return <EndgamesPage />;
}
