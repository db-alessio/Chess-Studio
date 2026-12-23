"use client";

import {
  ArrowRight,
  ChartBar,
  ClockCounterClockwise,
  GraduationCap,
  Robot,
  UsersThree,
} from "@/components/ui/phosphor-icons";
import { GuardedLink } from "@/components/app-shell";
import { saveGameForAnalysis } from "@/features/analysis";
import { userOutcome, type GameRow } from "@/features/history/outcome";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";

export function HomePage({ lastGame }: { lastGame: GameRow | null }) {
  const router = useRouter();

  function analyzeLastGame() {
    if (!lastGame) return;
    saveGameForAnalysis({
      pgn: lastGame.pgn,
      whiteName: lastGame.white_name,
      blackName: lastGame.black_name,
      client_game_id: lastGame.client_game_id,
    });
    router.push("/analisi");
  }

  const playedDate = lastGame
    ? new Intl.DateTimeFormat("it-IT", {
          day: "numeric",
          month: "short",
          year: "numeric",
      }).format(new Date(lastGame.played_at))
    : null;

  return (
    <main className="home-page">
      <header className="home-intro">
        <div className="home-intro-copy">
            <p className="eyebrow">CHESS STUDIO</p>
            <h1>Pronto per una partita?</h1>
        </div>
          <GuardedLink href="/gioca/istruttore" className="home-primary-action">
            <GraduationCap size={22} weight="fill" aria-hidden="true" />
            Gioca con l&apos;istruttore
          </GuardedLink>
      </header>

      {lastGame && (
          <section className="home-section home-last-game" aria-labelledby="last-game-heading">
            <h2 className="home-section-title" id="last-game-heading">Ultima partita</h2>
            <article className="home-last-game-row">
              <div className="home-last-game-main">
                <strong>{lastGame.white_name} — {lastGame.black_name}</strong>
                <span>{userOutcome(lastGame)}</span>
              </div>
              <time dateTime={lastGame.played_at}>{playedDate}</time>
              <Button type="button" onClick={analyzeLastGame}>
                Analizza
                <ArrowRight size={18} weight="regular" aria-hidden="true" />
              </Button>
            </article>
          </section>
      )}

      <section className="home-section" aria-labelledby="shortcuts-heading">
          <h2 className="home-section-title" id="shortcuts-heading">Scorciatoie</h2>
          <div className="home-shortcuts">
            <GuardedLink href="/gioca/bot" className="home-shortcut">
              <Robot size={22} weight="regular" aria-hidden="true" />
              <span>
                <strong>Contro il bot</strong>
                <small>Gioca contro Stockfish</small>
              </span>
              <ArrowRight size={18} weight="regular" aria-hidden="true" />
            </GuardedLink>
            <GuardedLink href="/gioca/locale" className="home-shortcut">
              <UsersThree size={22} weight="regular" aria-hidden="true" />
              <span>
                <strong>2 giocatori</strong>
                <small>Partita sullo stesso dispositivo</small>
              </span>
              <ArrowRight size={18} weight="regular" aria-hidden="true" />
            </GuardedLink>
            <GuardedLink href="/gioca" className="home-shortcut">
              <GraduationCap size={22} weight="regular" aria-hidden="true" />
              <span>
                <strong>Tutte le modalità</strong>
                <small>Vedi tutte le opzioni</small>
              </span>
              <ArrowRight size={18} weight="regular" aria-hidden="true" />
            </GuardedLink>
          </div>
      </section>

      <section className="home-section" aria-labelledby="improve-heading">
        <h2 className="home-section-title" id="improve-heading">Migliora</h2>
          <div className="home-improvements">
            <GuardedLink href="/analisi" className="home-improvement">
              <ChartBar size={22} weight="regular" aria-hidden="true" />
              <span>
                <strong>Analisi</strong>
                <small>Rivedi mosse e valutazioni</small>
              </span>
              <ArrowRight size={18} weight="regular" aria-hidden="true" />
            </GuardedLink>
            <GuardedLink href="/progressi" className="home-improvement">
              <ChartBar size={22} weight="regular" aria-hidden="true" />
              <span>
                <strong>Progressi</strong>
                <small>Elo, precisione e aperture</small>
              </span>
              <ArrowRight size={18} weight="regular" aria-hidden="true" />
            </GuardedLink>
            <GuardedLink href="/studia" className="home-improvement">
              <GraduationCap size={22} weight="regular" aria-hidden="true" />
              <span>
                <strong>Studia</strong>
                <small>Impara aperture e linee</small>
              </span>
              <ArrowRight size={18} weight="regular" aria-hidden="true" />
            </GuardedLink>
            <GuardedLink href="/storico" className="home-improvement">
              <ClockCounterClockwise size={22} weight="regular" aria-hidden="true" />
              <span>
                <strong>Storico</strong>
                <small>Ritrova le tue partite</small>
              </span>
              <ArrowRight size={18} weight="regular" aria-hidden="true" />
            </GuardedLink>
        </div>
      </section>

      <p className="home-coming-soon">In arrivo: Amico, Online</p>
    </main>
  );
}
