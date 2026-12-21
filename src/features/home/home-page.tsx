import Image from "next/image";
import {
  ArrowRight,
  BookOpen,
  ChartBar,
  ClockCounterClockwise,
  GlobeHemisphereEast,
  GraduationCap,
  Robot,
  TrendUp,
  UsersThree,
} from "@/components/ui/phosphor-icons";
import { GuardedLink } from "@/components/app-shell";
import { GAME_MODES, type GameModeId } from "@/lib/game-modes";

const improvements = [
  {
    title: "Analisi",
    description: "Rivedi le tue mosse e trova nuove idee.",
    piece: "wQ",
    tone: "analysis",
    Icon: ChartBar,
    href: "/analisi",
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
    href: "/storico",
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
  const modeIcons: Record<GameModeId, typeof GraduationCap> = {
    instructor: GraduationCap,
    bot: Robot,
    local: UsersThree,
    friend: UsersThree,
    online: GlobeHemisphereEast,
  };
  const pieces: Record<GameModeId, string> = {
    instructor: "wN",
    bot: "bN",
    local: "wK",
    friend: "wQ",
    online: "bB",
  };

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
          {GAME_MODES.map((mode) => {
            const Icon = modeIcons[mode.id];
            const card = (
              <article className={`play-card${mode.id === "bot" ? " play-card--featured" : ""}${mode.href === null ? " play-card--disabled" : ""} feature-card feature-card--${mode.id}${mode.href === null ? " feature-card--disabled" : ""}`}>
                <div className={`play-card-art${mode.id !== "bot" ? " play-card-art--quiet" : ""}`}>
                  <span className="icon-tile" aria-hidden="true">
                    <Icon size={24} weight="duotone" />
                  </span>
                  <PieceArtwork piece={pieces[mode.id]} />
                </div>
                <div className="play-card-content">
                  <div>
                    <h3>{mode.title}</h3>
                    <p>{mode.description}</p>
                  </div>
                  {mode.href ? (
                    <span className={`card-action${mode.id === "bot" ? " card-action--primary" : ""}`}>
                      Gioca <ArrowRight weight="duotone" aria-hidden="true" />
                    </span>
                  ) : (
                    <span className="coming-soon-badge">In arrivo</span>
                  )}
                </div>
              </article>
            );
            return mode.href ? (
              <GuardedLink key={mode.id} href={mode.href} className={`play-card-link${mode.id === "bot" ? " play-card-link--featured" : ""}`}>
                {card}
              </GuardedLink>
            ) : (
              <div key={mode.id} className="play-card-link">{card}</div>
            );
          })}
        </div>
      </section>

      <section className="home-section improve-section" aria-labelledby="improve-heading">
        <h2 className="home-section-title" id="improve-heading">Migliora</h2>
        <div className="improve-cards">
          {improvements.map(({ title, description, piece, Icon, tone, href }) => (
            <GuardedLink
              key={title}
              href={href ?? "#"}
              className={href ? "improve-card-link" : "improve-card-link improve-card-link--disabled"}
            >
            <article
              className={`improve-card feature-card feature-card--${tone}${tone === "analysis" ? "" : " feature-card--disabled"}`}
            >
              <div className="improve-card-heading">
                <span className="icon-tile" aria-hidden="true">
                  <Icon size={24} weight="duotone" />
                </span>
                {href ? null : <span className="coming-soon-badge">In arrivo</span>}
              </div>
              <h3>{title}</h3>
              <p>{description}</p>
              <PieceArtwork piece={piece} />
            </article>
            </GuardedLink>
          ))}
        </div>
      </section>
    </main>
  );
}
