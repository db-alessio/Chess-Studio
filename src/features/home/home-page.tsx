"use client";

import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Fire,
  Robot,
  UsersThree,
} from "@/components/ui/phosphor-icons";
import { GuardedLink } from "@/components/app-shell";
import { saveGameForAnalysis } from "@/features/analysis";
import { userOutcome, type GameRow } from "@/features/history/outcome";
import { getPersonaForElo } from "@/features/instructor/personas";
import { calculateEloTimeline } from "@/features/progress";
import type { StreakResult } from "@/features/progress";
import { useSettings } from "@/features/settings/storage";
import { Button } from "@/components/ui/button";
import { StaticBoard } from "@/components/static-board";

type HomePageProps = {
  lastGame: GameRow | null;
  games: GameRow[];
  isAuthenticated: boolean;
  displayName: string | null;
  streak: StreakResult | null;
};

function EloSparkline({ games }: { games: GameRow[] }) {
  const points = calculateEloTimeline(
    games.flatMap((game) => {
      if (game.opponent_elo === null || game.user_color === null) return [];
      return [{
        opponentElo: game.opponent_elo,
        playedAt: game.played_at,
        result: game.result,
        userColor: game.user_color,
      }];
    }),
  );
  if (points.length === 0) return null;

  const width = 200;
  const height = 48;
  const elos = points.map((point) => point.elo);
  const min = Math.min(...elos);
  const max = Math.max(...elos);
  const range = max - min || 1;
  const polyline = points.map((point, index) => {
    const x = points.length === 1 ? width / 2 : (index / (points.length - 1)) * width;
    const y = height - 4 - ((point.elo - min) / range) * (height - 8);
    return `${x},${y}`;
  }).join(" ");

  return (
    <svg className="home-progress-sparkline" viewBox={`0 0 ${width} ${height}`} role="img" aria-label="Andamento Elo">
      <polyline points={polyline} fill="none" stroke="var(--accent)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function HomePage({ lastGame, games, isAuthenticated, displayName, streak }: HomePageProps) {
  const router = useRouter();
  const settings = useSettings();
  const instructor = getPersonaForElo(settings.instructorElo);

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

  const title = displayName
    ? `Ciao ${displayName}, pronto per una partita?`
    : "Pronto per una partita?";

  const counts = games.reduce(
    (total, game) => {
      if (game.result === "1/2-1/2") total.draws += 1;
      else if (game.result === (game.user_color === "w" ? "1-0" : "0-1")) total.wins += 1;
      else total.losses += 1;
      return total;
    },
    { wins: 0, draws: 0, losses: 0 },
  );

  const eloPoints = calculateEloTimeline(
    games.flatMap((game) => {
      if (game.opponent_elo === null || game.user_color === null) return [];
      return [{
        opponentElo: game.opponent_elo,
        playedAt: game.played_at,
        result: game.result,
        userColor: game.user_color,
      }];
    }),
  );
  const latestElo = eloPoints.length > 0 ? eloPoints[eloPoints.length - 1].elo : null;

  const playedDate = lastGame
    ? new Intl.DateTimeFormat("it-IT", {
        day: "numeric",
        month: "short",
        year: "numeric",
      }).format(new Date(lastGame.played_at))
    : null;

  const outcome = lastGame ? userOutcome(lastGame) : null;
  const outcomeTone = lastGame
    ? lastGame.result === "1/2-1/2"
      ? "draw"
      : lastGame.result === (lastGame.user_color === "w" ? "1-0" : "0-1")
        ? "win"
        : "loss"
    : "draw";

  return (
    <main className="home-page">
      <div className="home-heading-row">
        <h1 className="home-title">{title}</h1>
        {streak && (
          <section
            className={`home-streak home-streak--${streak.status}`}
            aria-label={`${streak.current} giorni di serie`}
          >
            <Fire size={24} weight={streak.status === "spenta" ? "regular" : "fill"} aria-hidden="true" />
            <div>
              <strong>{streak.current}</strong>
              <span>
                {streak.status === "accesa"
                  ? "Serie al sicuro per oggi"
                  : streak.status === "da-salvare"
                    ? "Gioca oggi per non perderla"
                    : "Gioca una partita per accendere la fiamma"}
              </span>
            </div>
            {streak.status === "da-salvare" && (
              <GuardedLink href="/gioca" className="home-streak-link">Gioca</GuardedLink>
            )}
          </section>
        )}
      </div>

      <section className="home-section home-play-section" aria-labelledby="home-play-heading">
        <h2 className="home-section-title" id="home-play-heading">Gioca</h2>
        <div className="home-play-grid">
          <article className="home-instructor-card">
            <div className="home-instructor-top">
              <div className="home-instructor-avatar" aria-hidden="true">
                {instructor.name.slice(0, 1)}
              </div>
              <div>
                <strong>{instructor.name}</strong>
                <span>{instructor.elo} Elo</span>
              </div>
            </div>
            <div className="home-instructor-copy">
              <h3>Gioca con l&apos;istruttore</h3>
              <p>Commenta ogni mossa e ti ferma prima di un errore grave.</p>
              <GuardedLink href="/gioca/istruttore" className="home-primary-action">
                Inizia la partita
              </GuardedLink>
            </div>
            <div className="home-decorative-board" aria-hidden="true">
              <StaticBoard pgn="" />
            </div>
          </article>

          <div className="home-play-modes">
            <GuardedLink href="/gioca/bot" className="home-mode-card home-mode-card--bot">
              <span className="home-mode-icon" aria-hidden="true">
                <Robot size={32} weight="fill" />
              </span>
              <span>
                <strong>Contro il bot</strong>
              </span>
              <ArrowRight size={18} aria-hidden="true" />
            </GuardedLink>
            <GuardedLink href="/gioca/locale" className="home-mode-card home-mode-card--local">
              <span className="home-mode-icon" aria-hidden="true">
                <UsersThree size={32} weight="fill" />
              </span>
              <span>
                <strong>2 giocatori</strong>
              </span>
              <ArrowRight size={18} aria-hidden="true" />
            </GuardedLink>
          </div>
        </div>
      </section>

      <section className="home-section home-resume-section" aria-labelledby="home-resume-heading">
        <h2 className="home-section-title" id="home-resume-heading">Riprendi</h2>
        {games.length > 0 && lastGame ? (
          <div className="home-resume-grid">
            <article className="home-last-game-card">
              <h3>Ultima partita</h3>
              <div className="home-last-game-content">
                <StaticBoard pgn={lastGame.pgn} />
                <div className="home-last-game-info">
                  <strong className={`home-outcome home-outcome--${outcomeTone}`}>{outcome}</strong>
                  <span>{lastGame.white_name} — {lastGame.black_name}</span>
                  <time dateTime={lastGame.played_at}>{playedDate}</time>
                  <div className="home-last-game-actions">
                    <Button type="button" variant="outline" onClick={analyzeLastGame}>
                      Analizza
                    </Button>
                    <GuardedLink href="/studia/errori" className="home-text-link">
                      Allena i tuoi errori
                    </GuardedLink>
                  </div>
                </div>
              </div>
            </article>

            <article className="home-progress-card">
              <h3>Progressi</h3>
              <div className="home-progress-summary">
                <strong>{latestElo ?? "—"}<small> Elo</small></strong>
                <EloSparkline games={games} />
              </div>
              <div className="home-result-bar" aria-label={`${counts.wins} vinte, ${counts.draws} patte, ${counts.losses} perse`}>
                <span className="home-result-bar--win" style={{ flexGrow: counts.wins || 0 }} />
                <span className="home-result-bar--draw" style={{ flexGrow: counts.draws || 0 }} />
                <span className="home-result-bar--loss" style={{ flexGrow: counts.losses || 0 }} />
              </div>
              <div className="home-result-counts">
                <span><strong>{counts.wins}</strong> vinte</span>
                <span><strong>{counts.draws}</strong> patte</span>
                <span><strong>{counts.losses}</strong> perse</span>
              </div>
              <GuardedLink href="/progressi" className="home-details-link">
                Dettagli
                <ArrowRight size={16} aria-hidden="true" />
              </GuardedLink>
            </article>
          </div>
        ) : (
          <article className="home-empty-card">
            <div>
              <h3>Qui vedrai le tue partite e i tuoi progressi</h3>
              {!isAuthenticated && (
                <GuardedLink href="/accedi" className="home-primary-action">
                  Accedi
                </GuardedLink>
              )}
            </div>
          </article>
        )}
      </section>

      <section className="home-section home-study-section" aria-labelledby="home-study-heading">
        <h2 className="home-section-title" id="home-study-heading">Studia</h2>
        <div className="home-study-grid">
          <GuardedLink href="/studia/aperture" className="home-study-card home-study-card--opening">
            <strong>Aperture</strong>
            <small>Impara le prime mosse</small>
          </GuardedLink>
          <GuardedLink href="/studia/mediogioco" className="home-study-card home-study-card--middlegame">
            <strong>Mediogioco</strong>
            <small>Trova il piano migliore</small>
          </GuardedLink>
          <GuardedLink href="/studia/finali" className="home-study-card home-study-card--endgame">
            <strong>Finali</strong>
            <small>Trasforma il vantaggio</small>
          </GuardedLink>
          <GuardedLink href="/studia/tattiche" className="home-study-card home-study-card--tactics">
            <strong>Tattiche</strong>
            <small>Allenati sui temi tattici</small>
          </GuardedLink>
        </div>
      </section>
    </main>
  );
}
