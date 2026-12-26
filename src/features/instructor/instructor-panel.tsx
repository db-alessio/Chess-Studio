"use client";

import type { ReactNode } from "react";
import { GameAvatar } from "@/components/game-avatar";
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
  const badge = expression === "happy"
    ? "✓"
    : expression === "worried"
      ? "!"
      : expression === "thoughtful"
        ? "..."
        : null;
  return (
    <GameAvatar
      id={persona.id}
      className="instructor-avatar"
      badge={badge}
    />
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
