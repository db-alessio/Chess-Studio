import Image from "next/image";
import {
  ArrowRight,
  BookOpen,
  ChartBar,
  ClockCounterClockwise,
  GlobeHemisphereEast,
  Robot,
  TrendUp,
  UsersThree,
} from "@/components/ui/phosphor-icons";
import { GuardedLink } from "@/components/app-shell";

const improvements = [
  {
    title: "Analisi",
    description: "Rivedi le tue mosse e trova nuove idee.",
    piece: "wQ",
    tone: "analysis",
    Icon: ChartBar,
  },
  {
    title: "Teoria",
    description: "Esplora aperture e piani di gioco.",
    piece: "wN",
    tone: "theory",
    Icon: BookOpen,
  },
  {
    title: "Storico",
    description: "Ritrova le partite che hai giocato.",
    piece: "bR",
    tone: "history",
    Icon: ClockCounterClockwise,
  },
  {
    title: "Progressi",
    description: "Segui i tuoi risultati nel tempo.",
    piece: "wP",
    tone: "progress",
    Icon: TrendUp,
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
        <div className="home-intro-copy">
          <h1>Pronto per una partita?</h1>
          <p>Scegli come giocare e inizia quando vuoi.</p>
        </div>
        <div className="home-hero-art" aria-hidden="true">
          <Image className="hero-piece hero-piece--queen" src="/pieces/cburnett/wQ.svg" alt="" width={148} height={148} loading="eager" unoptimized />
          <Image className="hero-piece hero-piece--king" src="/pieces/cburnett/bK.svg" alt="" width={132} height={132} loading="eager" unoptimized />
          <Image className="hero-piece hero-piece--knight" src="/pieces/cburnett/wN.svg" alt="" width={116} height={116} loading="eager" unoptimized />
          <Image className="hero-piece hero-piece--bishop" src="/pieces/cburnett/bB.svg" alt="" width={100} height={100} loading="eager" unoptimized />
        </div>
      </header>

      <section className="home-section" aria-labelledby="play-heading">
        <h2 className="home-section-title" id="play-heading">Gioca</h2>
        <div className="play-cards">
          <GuardedLink href="/gioca/bot" className="play-card-link play-card-link--featured">
            <article className="play-card play-card--featured feature-card feature-card--bot">
              <div className="play-card-art">
                <span className="icon-tile" aria-hidden="true">
                  <Robot size={24} weight="duotone" />
                </span>
                <PieceArtwork piece="bN" />
                <span>Da principiante a forte</span>
              </div>
              <div className="play-card-content">
                <div>
                  <h3>Contro il bot</h3>
                  <p>Allena le tue mosse contro Stockfish, al tuo ritmo.</p>
                </div>
                <span className="card-action card-action--primary">
                  Gioca <ArrowRight weight="duotone" aria-hidden="true" />
                </span>
              </div>
            </article>
          </GuardedLink>

          <GuardedLink href="/gioca/locale" className="play-card-link">
            <article className="play-card feature-card feature-card--local">
              <div className="play-card-art play-card-art--quiet">
                <span className="icon-tile" aria-hidden="true">
                  <UsersThree size={24} weight="duotone" />
                </span>
                <PieceArtwork piece="wK" />
                <span>Una scacchiera, due persone</span>
              </div>
              <div className="play-card-content">
                <div>
                  <h3>2 giocatori</h3>
                  <p>Fai una partita insieme, sullo stesso dispositivo.</p>
                </div>
                <span className="card-action">
                  Gioca <ArrowRight weight="duotone" aria-hidden="true" />
                </span>
              </div>
            </article>
          </GuardedLink>

          <article className="play-card play-card--disabled feature-card feature-card--online feature-card--disabled">
            <div className="play-card-art play-card-art--quiet">
              <span className="icon-tile" aria-hidden="true">
                <GlobeHemisphereEast size={24} weight="duotone" />
              </span>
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
          {improvements.map(({ title, description, piece, Icon, tone }) => (
            <article
              className={`improve-card feature-card feature-card--${tone} feature-card--disabled`}
              key={title}
            >
              <div className="improve-card-heading">
                <span className="icon-tile" aria-hidden="true">
                  <Icon size={24} weight="duotone" />
                </span>
                <span className="coming-soon-badge">In arrivo</span>
              </div>
              <h3>{title}</h3>
              <p>{description}</p>
              <PieceArtwork piece={piece} />
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
