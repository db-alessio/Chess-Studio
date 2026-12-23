import type { Metadata } from "next";
import { OpeningsPage } from "@/features/study/openings-page";

export const metadata: Metadata = {
  title: "Aperture | Studia | Chess Studio",
};

export default function AperturePage() {
  return <OpeningsPage />;
}
