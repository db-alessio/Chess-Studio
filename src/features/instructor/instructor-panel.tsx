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
import type { MoveReview } from "./types";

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
  enabled: boolean;
  onEnabledChange: (enabled: boolean) => void;
  elo: number;
  onEloChange: (elo: number) => void;
  persona: InstructorPersona;
  guardLevel: GuardLevel;
  onGuardLevelChange: (level: GuardLevel) => void;
  opening: Opening | null;
  onOpeningChange: (id: string) => void;
  moveCount: number;
  lastReview: MoveReview | null;
  busy: boolean;
  error: string | null;
  onRetry: () => void;
}

export function InstructorPanel({
  enabled,
  onEnabledChange,
  elo,
  onEloChange,
  persona,
  guardLevel,
  onGuardLevelChange,
  opening,
  onOpeningChange,
  moveCount,
  lastReview,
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
  } else if (lastReview) {
    const info = RANK_INFO[lastReview.rank];
    const repertoire = buildRepertoireNote(persona.tone, lastReview.repertoire, opening);
    speech = (
      <>
        <span className={cn("rank-chip", `rank--${lastReview.rank}`)}>
          <strong>{info.symbol}</strong> {info.label}
        </span>
        <span>{buildComment(persona.tone, lastReview)}</span>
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
          <CardTitle className="game-card-title">
            {enabled ? persona.name : "Modalità istruttore"}
          </CardTitle>
          {enabled && <p className="instructor-subtitle">{persona.title}</p>}
        </div>
        <Button
          variant="outline"
          className="action-button instructor-toggle"
          aria-pressed={enabled}
          onClick={() => onEnabledChange(!enabled)}
        >
          {enabled ? "Attivo" : "Attiva"}
        </Button>
      </CardHeader>

      {enabled && (
        <CardContent className="game-card-content">
          <div className="instructor-speech">
            <InstructorAvatar persona={persona} />
            <div className="instructor-bubble" aria-live="polite">
              {speech}
            </div>
          </div>

          <div className="instructor-level">
            <label htmlFor="instructor-elo" className="instructor-level-label">
              <span>Livello istruttore</span>
              <strong>{elo} Elo</strong>
            </label>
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
              Più alto è il livello, più sono severe le valutazioni.
            </p>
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
        </CardContent>
      )}
    </Card>
  );
}
