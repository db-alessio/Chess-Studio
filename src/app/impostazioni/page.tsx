import type { Metadata } from "next";
import { SettingsPage } from "@/features/settings";

export const metadata: Metadata = {
  title: "Impostazioni | Chess Studio",
};

export default function ImpostazioniPage() {
  return <SettingsPage />;
}
