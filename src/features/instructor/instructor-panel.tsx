"use client";

import type { CSSProperties, ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getOpening, OPENINGS, RANK_INFO, type Opening } from "@/lib/chess";
import { cn } from "@/lib/utils";
import { buildComment, buildEndGameComment, buildRepertoireNote } from "./comments";
import { GUARD_LEVELS, type GuardLevel } from "./guard";
import {
  PERSONAS,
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
        {persona.id === "ada" ? (
          <>
            <path d="M12 22c0-10 5-14 12-14 8 0 12 6 12 15v12H12Z" fill="oklch(0.58 0.08 var(--avatar-hue))" />
            <path d="M15 17c3-6 7-8 11-8 5 0 8 3 9 8-7-3-14-3-20 0Z" fill="oklch(0.38 0.08 var(--avatar-hue))" />
            <g fill="none" stroke="oklch(0.25 0.02 90)" strokeWidth="1">
              <rect x="13.5" y="21" width="8" height="6" rx="2" />
              <rect x="26.5" y="21" width="8" height="6" rx="2" />
              <path d="M21.5 24h5" />
            </g>
          </>
        ) : persona.id === "gino" ? (
          <>
            <path d="M10 16c4-8 24-8 28 0l-3 4H13Z" fill="oklch(0.52 0.09 70)" />
            <path d="M13 20c1-8 7-12 11-12 6 0 11 4 12 12-7-4-16-4-23 0Z" fill="oklch(0.88 0.018 90)" />
            <path d="M16 17c2-5 5-7 8-8M32 17c-2-5-5-7-8-8" fill="none" stroke="oklch(0.96 0.01 100)" strokeWidth="2" />
            <path d="M18 29c2-2 4-1 6 1 2-2 4-3 6-1-1 4-11 4-12 0Z" fill="oklch(0.86 0.02 90)" />
          </>
        ) : persona.id === "marta" ? (
          <>
            <path d="M11 24c0-11 6-16 13-16 8 0 13 6 13 16v12H11Z" fill="oklch(0.48 0.09 var(--avatar-hue))" />
            <path d="M14 18c2-6 6-8 10-8 5 0 9 3 10 8-6-3-14-3-20 0Z" fill="oklch(0.38 0.08 var(--avatar-hue))" />
          </>
        ) : persona.id === "luca" ? (
          <>
            <path d="M13 19c2-7 7-10 11-10 6 0 10 3 11 10-7-3-15-3-22 0Z" fill="oklch(0.30 0.06 var(--avatar-hue))" />
            <path d="M16 29c2 6 14 6 16 0-2 8-14 8-16 0Z" fill="oklch(0.30 0.05 85)" />
          </>
        ) : persona.id === "ilaria" ? (
          <>
            <path d="M12 22c0-9 5-14 12-14 8 0 12 6 12 15v12H12Z" fill="oklch(0.58 0.08 var(--avatar-hue))" />
            <path d="M14 18c3-6 7-8 10-8 5 0 8 3 10 8-6-2-14-2-20 0Z" fill="oklch(0.42 0.08 var(--avatar-hue))" />
            <g fill="none" stroke="oklch(0.25 0.02 90)" strokeWidth="1">
              <rect x="13.5" y="21" width="8" height="6" rx="2" />
              <rect x="26.5" y="21" width="8" height="6" rx="2" />
              <path d="M21.5 24h5" />
            </g>
          </>
        ) : (
          <>
            <path d="M14 16c3-5 7-7 10-7 5 0 9 2 10 7-6-2-14-2-20 0Z" fill="oklch(0.76 0.035 90)" />
            <path d="M15 20l7-2M26 18l7 2" fill="none" stroke="oklch(0.25 0.02 90)" strokeWidth="1.8" strokeLinecap="round" />
          </>
        )}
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
  showEvaluation: boolean;
  onShowEvaluationChange: (show: boolean) => void;
  gameOutcome: "win" | "loss" | "draw" | null;
  compact?: boolean;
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
  showEvaluation,
  onShowEvaluationChange,
  gameOutcome,
  compact = false,
}: InstructorPanelProps) {
  let speech: ReactNode;
  if (gameOutcome) {
    speech = buildEndGameComment(persona, gameOutcome, moveCount);
  } else if (error) {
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
      ? buildRepertoireNote(persona, repertoireReview.repertoire, opening)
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
            {" "}{buildComment(persona, visibleHuman)}
          </span>
        )}
        {visibleBot ? (
          <span>
            <strong>Bot: </strong>
            <span className={cn("rank-chip", `rank--${visibleBot.rank}`)}>
              <MoveRankIcon rank={visibleBot.rank} size={20} />
              {RANK_INFO[visibleBot.rank].label}
            </span>
            {" "}{buildComment(persona, visibleBot)}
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

  if (compact) {
    return (
      <div className="instructor-compact">
        <div className="instructor-persona-list" role="radiogroup" aria-label="Istruttore">
          {PERSONAS.map((option) => (
            <button
              type="button"
              key={option.id}
              role="radio"
              aria-checked={persona.id === option.id}
              className={cn(
                "instructor-persona-choice",
                persona.id === option.id && "instructor-persona-choice--active",
              )}
              onClick={() => onEloChange(option.elo)}
            >
              <InstructorAvatar persona={option} />
              <span>{option.id === "gino" ? "Gino" : option.name.split(" ")[0]}</span>
            </button>
          ))}
        </div>

        <div className="instructor-selected-card">
          <strong>{persona.name}</strong>
          <span>{persona.title}</span>
          <p>{persona.greeting}</p>
          <label htmlFor="instructor-elo" className="instructor-level-label">
            <span>Elo dell&apos;istruttore</span>
            <strong>{elo} Elo</strong>
          </label>
          <input
            id="instructor-elo"
            className="instructor-slider"
            type="range"
            min={persona.eloMin}
            max={persona.eloMax}
            step={100}
            value={elo}
            onChange={(event) => onEloChange(Number(event.target.value))}
          />
        </div>

        <div className="instructor-simple-row">
          <label htmlFor="instructor-opening">Apertura</label>
          <select
            id="instructor-opening"
            className="instructor-select"
            value={opening?.id ?? ""}
            onChange={(event) => onOpeningChange(event.target.value)}
          >
            <option value="">Partita libera</option>
            <optgroup label="Con il Bianco">
              {OPENINGS.filter((item) => item.side === "w").map((item) => (
                <option key={item.id} value={item.id}>{item.name}</option>
              ))}
            </optgroup>
            <optgroup label="Con il Nero">
              {OPENINGS.filter((item) => item.side === "b").map((item) => (
                <option key={item.id} value={item.id}>{item.name}</option>
              ))}
            </optgroup>
          </select>
        </div>

        <div className="instructor-simple-row" role="group" aria-label="Fermami se sbaglio">
          <span>Fermami se sbaglio</span>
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
        </div>

        <label className="instructor-simple-row instructor-evaluation-row">
          <span>Barra di valutazione</span>
          <input
            type="checkbox"
            checked={showEvaluation}
            onChange={(event) => onShowEvaluationChange(event.target.checked)}
          />
        </label>
      </div>
    );
  }

  return (
    <Card className="game-card instructor-card">
      {!compact && (
        <CardHeader className="game-card-header">
          <div>
            <p className="eyebrow">ISTRUTTORE</p>
            <CardTitle className="game-card-title">{persona.name}</CardTitle>
            <p className="instructor-subtitle">{persona.title}</p>
            <p className="instructor-repertoire-list">
              Mi piace giocare: {[
                ...persona.repertoire.w,
                ...persona.repertoire.b,
              ].map((id) => getOpening(id)?.name).filter(Boolean).join(", ")}
            </p>
          </div>
        </CardHeader>
      )}

      <CardContent className="game-card-content">
          <label className="instructor-evaluation-toggle">
            <input
              type="checkbox"
              checked={showEvaluation}
              onChange={(event) => onShowEvaluationChange(event.target.checked)}
            />
            <span>Mostra valutazione</span>
          </label>

          {!compact && <div className="instructor-speech">
            <InstructorAvatar persona={persona} reactionRank={humanReview?.rank} />
            <div className="instructor-bubble" aria-live="polite">
              {speech}
            </div>
          </div>}

          <div className="instructor-level">
            <label htmlFor="instructor-elo" className="instructor-level-label">
              <span>Elo dell&apos;istruttore</span>
              <strong>{elo} Elo</strong>
            </label>
            {eloLocked ? (
              <p className="instructor-hint">Bloccato durante la partita.</p>
            ) : (
              <>
                <div className="instructor-persona-list" role="radiogroup" aria-label="Istruttore">
                  {PERSONAS.map((option) => (
                    <button
                      type="button"
                      key={option.id}
                      className={cn(
                        "instructor-persona-card",
                        persona.id === option.id && "instructor-persona-card--active",
                      )}
                      role="radio"
                      aria-checked={persona.id === option.id}
                      onClick={() => onEloChange(option.elo)}
                    >
                      <InstructorAvatar persona={option} />
                      <span className="instructor-persona-name">{option.name}</span>
                      <span className="instructor-persona-title">{option.title}</span>
                      <span className="instructor-persona-range">{option.eloMin}–{option.eloMax}</span>
                    </button>
                  ))}
                </div>
                <input
                  id="instructor-elo"
                  className="instructor-slider"
                  type="range"
                  min={persona.eloMin}
                  max={persona.eloMax}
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

          {!compact && moveCount > 0 && (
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
                        {buildComment(persona, visible)}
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
