import type { Metadata } from "next";
import { MiddlegamePage } from "@/features/study/middlegame-page";

export const metadata: Metadata = {
  title: "Mediogioco | Studia | Chess Studio",
};

export default function MediogiocoPage() {
  return <MiddlegamePage />;
}
