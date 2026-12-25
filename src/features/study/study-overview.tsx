"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { StaticBoard } from "@/components/static-board";
import {
  BookOpen,
  Crown,
  Flag,
  Lightning,
  ArrowRight,
} from "@/components/ui/phosphor-icons";
import { OPENINGS } from "@/lib/chess";
import { ENDGAME_POSITIONS } from "./endgames";
import { endgameProgressSchema } from "./endgames";
import { openingProgressSchema } from "./opening-training";
import { puzzleProgressSchema } from "./puzzles";

type StudyProgress = {
  openingsCompleted: number;
  endgamesCompleted: number;
  puzzleElo: number;
  puzzlesSolved: number;
};

const DEFAULT_PROGRESS: StudyProgress = {
  openingsCompleted: 0,
  endgamesCompleted: 0,
  puzzleElo: 1200,
  puzzlesSolved: 0,
};

export function StudyOverview() {
  const [progress, setProgress] = useState<StudyProgress>(DEFAULT_PROGRESS);

  useEffect(() => {
    let next = { ...DEFAULT_PROGRESS };
    if (typeof window === "undefined") return;

    try {
      const openingRaw = localStorage.getItem("chess-studio:opening-progress");
      if (openingRaw) {
        const parsed = openingProgressSchema.safeParse(JSON.parse(openingRaw));
        if (parsed.success) {
          const validIds = new Set(OPENINGS.map((opening) => opening.id));
          next.openingsCompleted = Object.entries(parsed.data).filter(
            ([id, value]) => validIds.has(id) && value.completed,
          ).length;
        }
      }

      const endgameRaw = localStorage.getItem("chess-studio:endgame-progress");
      if (endgameRaw) {
        const parsed = endgameProgressSchema.safeParse(JSON.parse(endgameRaw));
        if (parsed.success) {
          const validIds = new Set(ENDGAME_POSITIONS.map((position) => position.id));
          next.endgamesCompleted = new Set(
            parsed.data.completedIds.filter((id) => validIds.has(id)),
          ).size;
        }
      }

      const puzzleRaw = localStorage.getItem("chess-studio:puzzle-progress");
      if (puzzleRaw) {
        const parsed = puzzleProgressSchema.safeParse(JSON.parse(puzzleRaw));
        if (parsed.success) {
          next.puzzleElo = parsed.data.elo;
          next.puzzlesSolved = parsed.data.solvedIds.length;
        }
      }
    } catch {
      next = { ...DEFAULT_PROGRESS };
    }
    queueMicrotask(() => setProgress(next));
  }, []);

  return (
    <div className="study-overview">
      <article className="study-error-feature">
        <div className="study-error-feature-copy">
          <span className="study-feature-kicker">Rivedi e correggi</span>
          <h2>Errori dalle tue partite</h2>
          <p>Trasforma gli errori analizzati in esercizi personalizzati.</p>
          <Link className="study-primary-action" href="/studia/errori">
            Allena i tuoi errori
          </Link>
        </div>
        <StaticBoard
          pgn=""
          className="study-feature-board"
          squareClassName="study-feature-board-square"
        />
      </article>

      <section className="study-overview-section" aria-labelledby="study-path-heading">
        <h2 id="study-path-heading">Percorso</h2>
        <div className="study-path-grid">
          <Link className="study-path-card study-path-card--opening" href="/studia/aperture">
            <span className="study-path-icon" aria-hidden="true">
              <BookOpen size={30} weight="regular" />
            </span>
            <span>
              <strong>Aperture</strong>
              <small>Impara le linee e i principi iniziali.</small>
              <span className="study-progress">{progress.openingsCompleted} / {OPENINGS.length} completate</span>
            </span>
            <ArrowRight size={18} aria-hidden="true" />
          </Link>
          <Link className="study-path-card study-path-card--middlegame" href="/studia/mediogioco">
            <span className="study-path-icon" aria-hidden="true">
              <Crown size={30} weight="regular" />
            </span>
            <span>
              <strong>Mediogioco</strong>
              <small>Trova piani migliori e valuta le strutture.</small>
            </span>
            <ArrowRight size={18} aria-hidden="true" />
          </Link>
          <Link className="study-path-card study-path-card--endgame" href="/studia/finali">
            <span className="study-path-icon" aria-hidden="true">
              <Flag size={30} weight="regular" />
            </span>
            <span>
              <strong>Finali</strong>
              <small>Pratica re, pedoni e pezzi.</small>
              <span className="study-progress">{progress.endgamesCompleted} / {ENDGAME_POSITIONS.length} completati</span>
            </span>
            <ArrowRight size={18} aria-hidden="true" />
          </Link>
        </div>
      </section>

      <section className="study-overview-section" aria-labelledby="study-quick-heading">
        <h2 id="study-quick-heading">Allenamento rapido</h2>
        <Link className="study-tactics-card" href="/studia/tattiche">
          <span className="study-tactics-icon" aria-hidden="true">
            <Lightning size={32} weight="fill" />
          </span>
          <span className="study-tactics-copy">
            <strong>Tattiche</strong>
            <small>Allenati sui temi tattici</small>
          </span>
          <span className="study-tactics-stats">
            <span><strong>{progress.puzzleElo}</strong> Elo puzzle</span>
            <span><strong>{progress.puzzlesSolved}</strong> problemi risolti</span>
          </span>
          <ArrowRight size={18} aria-hidden="true" />
        </Link>
      </section>
    </div>
  );
}
