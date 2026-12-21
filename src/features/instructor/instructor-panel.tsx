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
import type { MoveRank } from "@/lib/chess";

type InstructorExpression = "neutral" | "happy" | "thoughtful" | "worried";

function expressionForRank(rank?: MoveRank | null): InstructorExpression {
  if (!rank) return "neutral";
  if (["brilliant", "great", "best", "excellent", "good", "book"].includes(rank)) return "happy";
  if (rank === "tricky") return "thoughtful";
  if (["inaccuracy", "mistake", "miss", "blunder"].includes(rank)) return "worried";
  return "neutral";
}

export function InstructorAvatar({
  persona,
  reactionRank,
}: {
  persona: InstructorPersona;
  reactionRank?: MoveRank | null;
}) {
  const expression = expressionForRank(reactionRank);
  return (
    <div
      className="instructor-avatar"
      style={{ "--avatar-hue": persona.hue } as CSSProperties}
      aria-hidden="true"
    >
      <svg
        className={`instructor-avatar-svg instructor-avatar-svg--${expression}`}
        viewBox="0 0 48 48"
        role="presentation"
      >
        <circle cx="24" cy="24" r="21" fill="currentColor" opacity="0.12" />
        <circle cx="24" cy="24" r="15" fill="oklch(0.93 0.055 85)" />
        <path d="M13 20c2-7 8-10 15-9 5 1 8 4 9 8-8-3-16-3-24 1Z" fill="oklch(0.30 0.06 var(--avatar-hue))" />
        {expression === "thoughtful" ? (
          <>
            <circle cx="18.5" cy="23" r="1.4" fill="oklch(0.25 0.02 90)" />
            <circle cx="29.5" cy="23" r="1.4" fill="oklch(0.25 0.02 90)" />
            <path d="M20 32c2.5-1.5 5.5-1.5 8 0" fill="none" stroke="oklch(0.25 0.02 90)" strokeWidth="1.6" strokeLinecap="round" />
          </>
        ) : expression === "worried" ? (
          <>
            <path d="M15.5 21l5-1M27.5 20l5 1" fill="none" stroke="oklch(0.25 0.02 90)" strokeWidth="1.4" strokeLinecap="round" />
            <circle cx="18.5" cy="24" r="1.4" fill="oklch(0.25 0.02 90)" />
            <circle cx="29.5" cy="24" r="1.4" fill="oklch(0.25 0.02 90)" />
            <path d="M20 33c2.5-2.5 5.5-2.5 8 0" fill="none" stroke="oklch(0.25 0.02 90)" strokeWidth="1.6" strokeLinecap="round" />
          </>
        ) : expression === "happy" ? (
          <>
            <path d="M15 22c2-1.5 4-1.5 6 0M27 22c2-1.5 4-1.5 6 0" fill="none" stroke="oklch(0.25 0.02 90)" strokeWidth="1.4" strokeLinecap="round" />
            <path d="M17.5 29c3.5 5 9.5 5 13 0Z" fill="oklch(0.58 0.16 25)" />
          </>
        ) : (
          <>
            <circle cx="18.5" cy="23.5" r="1.4" fill="oklch(0.25 0.02 90)" />
            <circle cx="29.5" cy="23.5" r="1.4" fill="oklch(0.25 0.02 90)" />
            <path d="M20 32h8" fill="none" stroke="oklch(0.25 0.02 90)" strokeWidth="1.6" strokeLinecap="round" />
          </>
        )}
      </svg>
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
            <InstructorAvatar persona={persona} reactionRank={humanReview?.rank} />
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
