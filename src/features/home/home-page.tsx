import Image from "next/image";
import {
  ArrowRight,
  BarChart3,
  BookOpen,
  History,
  TrendingUp,
} from "lucide-react";
import { GuardedLink } from "@/components/app-shell";

const improvements = [
  {
    title: "Analisi",
    description: "Rivedi le tue mosse e trova nuove idee.",
    piece: "wQ",
    Icon: BarChart3,
  },
  {
    title: "Teoria",
    description: "Esplora aperture e piani di gioco.",
    piece: "wN",
    Icon: BookOpen,
  },
  {
    title: "Storico",
    description: "Ritrova le partite che hai giocato.",
    piece: "bR",
    Icon: History,
  },
  {
    title: "Progressi",
    description: "Segui i tuoi risultati nel tempo.",
    piece: "wP",
    Icon: TrendingUp,
  },
];

function PieceArtwork({ piece }: { piece: string }) {
  return (
    <Image
      className="home-card-piece"
      src={`/pieces/cburnett/${piece}.svg`}
      alt=""
      aria-hidden="true"
      width={64}
      height={64}
      unoptimized
    />
  );
}

export function HomePage() {
  return (
    <main className="home-page">
      <header className="home-intro">
        <h1>Pronto per una partita?</h1>
        <p>Scegli come giocare e inizia quando vuoi.</p>
      </header>

      <section className="home-section" aria-labelledby="play-heading">
        <h2 className="home-section-title" id="play-heading">Gioca</h2>
        <div className="play-cards">
          <GuardedLink href="/gioca/bot" className="play-card-link play-card-link--featured">
            <article className="play-card play-card--featured">
              <div className="play-card-art">
                <PieceArtwork piece="bN" />
                <span>Da principiante a forte</span>
              </div>
              <div className="play-card-content">
                <div>
                  <h3>Contro il bot</h3>
                  <p>Allena le tue mosse contro Stockfish, al tuo ritmo.</p>
                </div>
                <span className="card-action card-action--primary">
                  Gioca <ArrowRight aria-hidden="true" />
                </span>
              </div>
            </article>
          </GuardedLink>

          <GuardedLink href="/gioca/locale" className="play-card-link">
            <article className="play-card">
              <div className="play-card-art play-card-art--quiet">
                <PieceArtwork piece="wK" />
                <span>Una scacchiera, due persone</span>
              </div>
              <div className="play-card-content">
                <div>
                  <h3>2 giocatori</h3>
                  <p>Fai una partita insieme, sullo stesso dispositivo.</p>
                </div>
                <span className="card-action">
                  Gioca <ArrowRight aria-hidden="true" />
                </span>
              </div>
            </article>
          </GuardedLink>

          <article className="play-card play-card--disabled">
            <div className="play-card-art play-card-art--quiet">
              <PieceArtwork piece="bB" />
              <span>Partite contro altre persone</span>
            </div>
            <div className="play-card-content">
              <div>
                <h3>Online</h3>
                <p>Presto potrai sfidare giocatori da ogni luogo.</p>
              </div>
              <span className="coming-soon-badge">In arrivo</span>
            </div>
          </article>
        </div>
      </section>

      <section className="home-section improve-section" aria-labelledby="improve-heading">
        <h2 className="home-section-title" id="improve-heading">Migliora</h2>
        <div className="improve-cards">
          {improvements.map(({ title, description, piece, Icon }) => (
            <article className="improve-card" key={title}>
              <div className="improve-card-heading">
                <PieceArtwork piece={piece} />
                <span className="coming-soon-badge">In arrivo</span>
              </div>
              <h3><Icon aria-hidden="true" />{title}</h3>
              <p>{description}</p>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
