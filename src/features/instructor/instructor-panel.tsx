"use client";

import type { CSSProperties, ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { OPENINGS, RANK_INFO, type Opening } from "@/lib/chess";
import { cn } from "@/lib/utils";
import { buildComment, buildRepertoireNote } from "./comments";
import { GUARD_LEVELS, type GuardLevel } from "./guard";
import {
  INSTRUCTOR_ELO_MAX,
  INSTRUCTOR_ELO_MIN,
  type InstructorPersona,
} from "./personas";
import type { MoveReview } from "@/lib/review";
import { MoveRankIcon } from "@/components/ui/move-rank-icon";

export function InstructorAvatar({ persona }: { persona: InstructorPersona }) {
  return (
    <div
      className="instructor-avatar"
      style={{ "--avatar-hue": persona.hue } as CSSProperties}
      aria-hidden="true"
    >
      {persona.glyph}
    </div>
  );
}

interface InstructorPanelProps {
  elo: number;
  onEloChange: (elo: number) => void;
  eloLocked: boolean;
  persona: InstructorPersona;
  guardLevel: GuardLevel;
  onGuardLevelChange: (level: GuardLevel) => void;
  opening: Opening | null;
  onOpeningChange: (id: string) => void;
  moveCount: number;
  humanReview: MoveReview | null;
  botReview: MoveReview | null;
  reviews: (MoveReview | null)[];
  hideBestMove: boolean;
  busy: boolean;
  error: string | null;
  onRetry: () => void;
}

export function InstructorPanel({
  elo,
  onEloChange,
  eloLocked,
  persona,
  guardLevel,
  onGuardLevelChange,
  opening,
  onOpeningChange,
  moveCount,
  humanReview,
  botReview,
  reviews,
  hideBestMove,
  busy,
  error,
  onRetry,
}: InstructorPanelProps) {
  let speech: ReactNode;
  if (error) {
    speech = (
      <>
        <span>{error}</span>
        <Button variant="outline" className="action-button guard-button" onClick={onRetry}>
          Riprova
        </Button>
      </>
    );
  } else if (moveCount === 0) {
    speech = persona.greeting;
  } else if (humanReview || botReview) {
    const visibleReview = (review: MoveReview | null) =>
      review ? { ...review, bestSan: hideBestMove ? null : review.bestSan } : null;
    const visibleHuman = visibleReview(humanReview);
    const visibleBot = visibleReview(botReview);
    const repertoireReview = visibleHuman ?? visibleBot;
    const repertoire = repertoireReview
      ? buildRepertoireNote(persona.tone, repertoireReview.repertoire, opening)
      : null;
    speech = (
      <>
        {visibleHuman && (
          <span>
            <strong>Tu: </strong>
            <span className={cn("rank-chip", `rank--${visibleHuman.rank}`)}>
              <MoveRankIcon rank={visibleHuman.rank} size={20} />
              {RANK_INFO[visibleHuman.rank].label}
            </span>
            {" "}{buildComment(persona.tone, visibleHuman)}
          </span>
        )}
        {visibleBot ? (
          <span>
            <strong>Bot: </strong>
            <span className={cn("rank-chip", `rank--${visibleBot.rank}`)}>
              <MoveRankIcon rank={visibleBot.rank} size={20} />
              {RANK_INFO[visibleBot.rank].label}
            </span>
            {" "}{buildComment(persona.tone, visibleBot)}
          </span>
        ) : (
          <span>Sto analizzando la mossa…</span>
        )}
        {repertoire && <span className="instructor-repertoire">{repertoire}</span>}
      </>
    );
  } else {
    speech = busy ? "Sto analizzando la mossa…" : persona.greeting;
  }

  return (
    <Card className="game-card instructor-card">
      <CardHeader className="game-card-header">
        <div>
          <p className="eyebrow">ISTRUTTORE</p>
          <CardTitle className="game-card-title">{persona.name}</CardTitle>
          <p className="instructor-subtitle">{persona.title}</p>
        </div>
      </CardHeader>

      <CardContent className="game-card-content">
          <div className="instructor-speech">
            <InstructorAvatar persona={persona} />
            <div className="instructor-bubble" aria-live="polite">
              {speech}
            </div>
          </div>

          <div className="instructor-level">
            <label htmlFor="instructor-elo" className="instructor-level-label">
              <span>Elo dell&apos;istruttore</span>
              <strong>{elo} Elo</strong>
            </label>
            {eloLocked ? (
              <p className="instructor-hint">Bloccato durante la partita.</p>
            ) : (
              <>
                <input
                  id="instructor-elo"
                  className="instructor-slider"
                  type="range"
                  min={INSTRUCTOR_ELO_MIN}
                  max={INSTRUCTOR_ELO_MAX}
                  step={100}
                  value={elo}
                  onChange={(event) => onEloChange(Number(event.target.value))}
                />
                <p className="instructor-hint">
                  Più alto è l&apos;Elo, più forte gioca il bot.
                </p>
              </>
            )}
          </div>

          <div className="instructor-level">
            <label htmlFor="instructor-opening" className="instructor-level-label">
              <span>Apertura che stai giocando</span>
            </label>
            <select
              id="instructor-opening"
              className="instructor-select"
              value={opening?.id ?? ""}
              onChange={(event) => onOpeningChange(event.target.value)}
            >
              <option value="">Nessuna (partita libera)</option>
              <optgroup label="Con il Bianco">
                {OPENINGS.filter((o) => o.side === "w").map((o) => (
                  <option key={o.id} value={o.id}>{o.name}</option>
                ))}
              </optgroup>
              <optgroup label="Con il Nero">
                {OPENINGS.filter((o) => o.side === "b").map((o) => (
                  <option key={o.id} value={o.id}>{o.name}</option>
                ))}
              </optgroup>
            </select>
            <p className="instructor-hint">
              {opening
                ? "Ti avviso quando esci dalla teoria e ti indico la mossa prevista."
                : "Scegline una e ti seguo lungo la linea di teoria."}
            </p>
          </div>

          <div className="instructor-level" role="group" aria-labelledby="instructor-guard-label">
            <span id="instructor-guard-label" className="instructor-level-label">
              <span>Fermami se sbaglio</span>
            </span>
            <div className="instructor-segments">
              {GUARD_LEVELS.map((level) => (
                <Button
                  key={level.id}
                  variant="outline"
                  className="action-button instructor-segment"
                  aria-pressed={guardLevel === level.id}
                  onClick={() => onGuardLevelChange(level.id)}
                >
                  {level.label}
                </Button>
              ))}
            </div>
            <p className="instructor-hint">
              La partita si ferma e puoi rifare la mossa, oppure giocarla comunque.
            </p>
          </div>

          {moveCount > 0 && (
            <details className="instructor-comments">
              <summary>Tutti i commenti</summary>
              <div className="instructor-comments-list">
                {[...reviews].map((review, index) => ({ review, index }))
                  .filter((item) => item.review !== null)
                  .reverse()
                  .map(({ review, index }) => {
                    if (!review) return null;
                    const visible = hideBestMove ? { ...review, bestSan: null } : review;
                    return (
                      <p key={index}>
                        <strong>{index + 1}. {review.san}</strong>{" "}
                        <span className={cn("rank-chip", `rank--${review.rank}`)}>
                          {RANK_INFO[review.rank].symbol} {RANK_INFO[review.rank].label}
                        </span>{" "}
                        {buildComment(persona.tone, visible)}
                      </p>
                    );
                  })}
              </div>
            </details>
          )}
      </CardContent>
    </Card>
  );
}
