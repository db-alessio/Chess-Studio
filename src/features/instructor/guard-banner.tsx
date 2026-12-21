"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { RANK_INFO } from "@/lib/chess";
import { cn } from "@/lib/utils";
import { buildComment } from "./comments";
import type { GuardState } from "./guard";
import type { InstructorPersona } from "./personas";
import { InstructorAvatar } from "./instructor-panel";

interface GuardBannerProps {
  persona: InstructorPersona;
  state: GuardState;
  onRetry: () => void;
  onContinue: () => void;
  onSkip: () => void;
  onShowBest: () => void;
}

/** Avviso sotto la scacchiera: ferma la partita finché non si sceglie se rifare la mossa. */
export function GuardBanner({ persona, state, onRetry, onContinue, onSkip, onShowBest }: GuardBannerProps) {
  if (state.status === "idle") return null;

  if (state.status === "checking") {
    return (
      <div className="guard-banner guard-banner--checking" aria-live="polite">
        <span>Controllo la mossa…</span>
        <Button variant="outline" className="action-button guard-button" onClick={onSkip}>
          Salta
        </Button>
      </div>
    );
  }

  return (
    <FlaggedBanner
      key={`${state.review.ply}:${state.review.san}`}
      persona={persona}
      review={state.review}
      onRetry={onRetry}
      onContinue={onContinue}
      onShowBest={onShowBest}
    />
  );
}

function FlaggedBanner({
  persona,
  review,
  onRetry,
  onContinue,
  onShowBest,
}: {
  persona: InstructorPersona;
  review: Extract<GuardState, { status: "flagged" }>["review"];
  onRetry: () => void;
  onContinue: () => void;
  onShowBest: () => void;
}) {
  const [showBest, setShowBest] = useState(false);
  const info = RANK_INFO[review.rank];

  return (
    <div className={cn("guard-banner", `rank--${review.rank}`)} role="alert">
      <div className="guard-banner-speech">
        <InstructorAvatar persona={persona} reactionRank={review.rank} />
        <div className="guard-banner-text">
          <span className="rank-chip">
            <strong>{info.symbol}</strong> {info.label}
          </span>
          <span>{buildComment(persona.tone, { ...review, bestSan: null })}</span>
        </div>
      </div>
      <div className="guard-banner-actions">
        <Button className="guard-button" onClick={onRetry} autoFocus>
          Rifai la mossa
        </Button>
        <Button variant="outline" className="action-button guard-button" onClick={onContinue}>
          Gioca comunque
        </Button>
        {review.bestSan && !showBest && (
          <Button
            variant="outline"
            className="action-button guard-button"
            onClick={() => {
              setShowBest(true);
              onShowBest();
            }}
          >
            Mostra sulla scacchiera
          </Button>
        )}
      </div>
    </div>
  );
}
