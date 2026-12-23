import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, BookOpen } from "@/components/ui/phosphor-icons";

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
      <section className="study-topic-grid" aria-label="Argomenti di studio">
        <Link className="study-topic-card" href="/studia/errori">
          <strong>Errori dalle tue partite</strong>
          <span>Rivedi gli errori delle partite analizzate</span>
          <ArrowRight size={18} weight="regular" aria-hidden="true" />
        </Link>
        <Link className="study-topic-card" href="/studia/aperture">
          <BookOpen size={30} weight="regular" aria-hidden="true" />
          <strong>Aperture</strong>
          <span>Impara e allena le linee</span>
          <ArrowRight size={18} weight="regular" aria-hidden="true" />
        </Link>
        <Link className="study-topic-card" href="/studia/tattiche">
          <strong>Tattiche</strong>
          <span>Allenati su fork, pin e matto</span>
          <ArrowRight size={18} weight="regular" aria-hidden="true" />
        </Link>
        <Link className="study-topic-card" href="/studia/finali">
          <strong>Finali</strong>
          <span>Pratica re, pedoni e pezzi</span>
          <ArrowRight size={18} weight="regular" aria-hidden="true" />
        </Link>
        <Link className="study-topic-card" href="/studia/mediogioco">
          <strong>Mediogioco</strong>
          <span>Analizza piani e strutture</span>
          <ArrowRight size={18} weight="regular" aria-hidden="true" />
        </Link>
      </section>
    </main>
  );
}
