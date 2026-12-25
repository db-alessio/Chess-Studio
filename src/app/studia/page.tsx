import type { Metadata } from "next";
import { StudyOverview } from "@/features/study/study-overview";

export const metadata: Metadata = {
  title: "Studia | Chess Studio",
};

export default function StudiaPage() {
  return (
    <main className="study-page">
      <header className="study-heading">
        <p className="eyebrow">STUDIA</p>
        <h1>Scegli cosa studiare</h1>
      </header>
      <StudyOverview />
    </main>
  );
}
