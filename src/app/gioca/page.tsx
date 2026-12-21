import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  GraduationCap,
  Robot,
  UsersThree,
  GlobeHemisphereEast,
} from "@/components/ui/phosphor-icons";
import { GAME_MODES, type GameModeId } from "@/lib/game-modes";
import { PlayerStrip } from "@/features/game/components/player-strip";
import { PlayPreviewBoard } from "@/features/game/components/play-preview-board";

export const metadata: Metadata = {
  title: "Gioca | Chess Studio",
  description: "Scegli una modalità di gioco.",
};

const icons: Record<GameModeId, typeof GraduationCap> = {
  instructor: GraduationCap,
  bot: Robot,
  local: UsersThree,
  friend: UsersThree,
  online: GlobeHemisphereEast,
};

export default function PlayPage() {
  return (
    <main className="play-modes-page">
      <section className="play-preview-column" aria-label="Anteprima scacchiera">
        <PlayerStrip
          color="b"
          isActive={false}
          isWinner={false}
          isGameOver={false}
          name="Avversario"
        />
        <PlayPreviewBoard />
        <PlayerStrip
          color="w"
          isActive={false}
          isWinner={false}
          isGameOver={false}
          name="Tu"
        />
      </section>
      <aside className="play-modes-column">
        <header className="play-modes-heading">
          <p className="eyebrow">Modalità</p>
          <h1>Gioca</h1>
        </header>
        <section className="play-mode-list" aria-label="Modalità di gioco">
          {GAME_MODES.map((mode) => {
            const Icon = icons[mode.id];
            const content = (
              <>
                <span className={`play-mode-icon play-mode-icon--${mode.id}`} aria-hidden="true">
                  <Icon size={36} weight="duotone" />
                </span>
                <span className="play-mode-copy">
                  <strong>{mode.title}</strong>
                  <span>{mode.description}</span>
                </span>
                {mode.href ? (
                  <ArrowRight className="play-mode-arrow" size={24} weight="duotone" aria-hidden="true" />
                ) : (
                  <span className="play-mode-coming">In arrivo</span>
                )}
              </>
            );
            return mode.href ? (
              <Link key={mode.id} href={mode.href} className="play-mode-card" data-testid={`play-mode-${mode.id}`}>
                {content}
              </Link>
            ) : (
              <div key={mode.id} className="play-mode-card play-mode-card--disabled" aria-disabled="true">
                {content}
              </div>
            );
          })}
        </section>
      </aside>
    </main>
  );
}
