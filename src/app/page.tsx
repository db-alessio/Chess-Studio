import type { Metadata } from "next";
import { HomePage } from "@/features/home";

export const metadata: Metadata = {
  title: "Home | Chess Studio",
  description: "Scegli come giocare e migliora la tua partita a scacchi.",
};

export default function Home() {
  return <HomePage />;
}
