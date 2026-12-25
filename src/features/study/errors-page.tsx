"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Chess } from "chess.js";
import { Button } from "@/components/ui/button";
import { GameBoard } from "@/features/game/components/game-board";
import { saveGameForAnalysis } from "@/features/analysis";
import { getLegalMoves, isChessSquare, type Square } from "@/lib/chess";
import { UciEngine } from "@/lib/engine";
import { analysePly, judgeTrialMove } from "@/lib/review";
import {
  applyErrorReview,
  isErrorDue,
  type ErrorExercise,
  type ErrorPhase,
  type ErrorReviewProgress,
} from "./error-training";

export function ErrorsPage({
  userId,
  exercises,
}: {
  userId: string;
  exercises: ErrorExercise[];
}) {
  const router = useRouter();
  const [phase, setPhase] = useState<"tutte" | ErrorPhase>("tutte");
  const [progress, setProgress] = useState<ErrorReviewProgress>(() => {
    try {
      const raw = localStorage.getItem(`chess-studio:error-progress:${userId}`);
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  });
  const filtered = useMemo(
    () => exercises.filter((exercise) =>
      (phase === "tutte" || exercise.phase === phase)
      && isErrorDue(progress, exercise.id),
    ),
    [exercises, phase, progress],
  );
  const [index, setIndex] = useState(0);
  const exercise = filtered[index] ?? null;
  const [selected, setSelected] = useState<Square | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [showSolution, setShowSolution] = useState(false);

  const chess = useMemo(
    () => exercise ? new Chess(exercise.fen) : null,
    [exercise],
  );
  const legalMoves = selected && chess ? getLegalMoves(chess, selected) : [];

  function saveProgress(next: ErrorReviewProgress) {
    setProgress(next);
    try {
      localStorage.setItem(`chess-studio:error-progress:${userId}`, JSON.stringify(next));
    } catch {
      // Progress remains in memory if localStorage is unavailable.
    }
  }

  async function tryMove(from: Square, to: Square) {
    if (!exercise || !chess) return;
    const candidates = getLegalMoves(chess, from).filter((move) => move.to === to);
    if (candidates.length === 0) return;
    const candidate = candidates.find((move) => move.promotion) ?? candidates[0];
    const moved = chess.move({
      from,
      to,
      ...(candidate.promotion ? { promotion: "q" as const } : {}),
    });
    if (!moved) return;
    const engine = new UciEngine();
    try {
      const candidateUci = `${moved.from}${moved.to}${moved.promotion ?? ""}`;
      const candidateAnalysis = await analysePly(engine, moved, new Map());
      const judgement = judgeTrialMove({
        elo: 1500,
        bestLine: {
          move: exercise.bestUci,
          cp: exercise.bestCp,
          depth: exercise.bestDepth,
        },
        candidateUci,
        candidateAnalysis,
      });
      const original = candidateUci === exercise.bestUci
        ? "Ottimo"
        : judgement;
      if (original === "Ottimo" || original === "Buona alternativa") {
        saveProgress(applyErrorReview(progress, exercise.id, true));
        setMessage(original);
      } else {
        saveProgress(applyErrorReview(progress, exercise.id, false));
        setMessage("Non ancora.");
      }
      setSelected(null);
    } finally {
      engine.dispose();
    }
  }

  function handleSquare(square: string) {
    if (!isChessSquare(square) || !chess) return;
    if (selected && selected !== square) {
      void tryMove(selected, square);
      return;
    }
    setSelected(chess.get(square)?.color === chess.turn() ? square : null);
  }

  function nextExercise() {
    setIndex((value) => filtered.length ? (value + 1) % filtered.length : 0);
    setSelected(null);
    setMessage(null);
    setShowSolution(false);
  }

  function openGame() {
    if (!exercise) return;
    saveGameForAnalysis({
      pgn: exercise.pgn,
      whiteName: "Bianco",
      blackName: "Nero",
      client_game_id: exercise.clientGameId,
    });
    router.push("/analisi");
  }

  return (
    <main className="errors-page">
      <header className="study-heading">
        <p className="eyebrow">STUDIA</p>
        <h1>Problemi dai tuoi errori</h1>
      </header>
      <div className="errors-filters" aria-label="Filtra per fase">
        {(["tutte", "apertura", "mediogioco", "finale"] as const).map((value) => (
          <Button
            type="button"
            key={value}
            variant="outline"
            aria-pressed={phase === value}
            onClick={() => {
              setPhase(value);
              setIndex(0);
              setMessage(null);
              setShowSolution(false);
            }}
          >
            {value === "tutte" ? "Tutte" : value[0].toUpperCase() + value.slice(1)}
          </Button>
        ))}
      </div>
      {exercises.length === 0 ? (
        <section className="errors-empty">
          <p>Non ci sono ancora problemi disponibili.</p>
          <p>Apri una partita, avvia l&apos;analisi e salva il risultato. Gli errori appariranno qui.</p>
        </section>
      ) : !exercise ? (
        <section className="errors-empty">
          <p>Questi problemi sono già riprogrammati o imparati.</p>
        </section>
      ) : (
        <section className="errors-exercise">
          <div className="errors-board">
            <GameBoard
              flipped={exercise.color === "b"}
              fen={chess?.fen() ?? exercise.fen}
              isGameOver={false}
              interactionLocked={false}
              legalMoves={legalMoves}
              lastMove={undefined}
              onDropPiece={(from, to) => {
                if (!isChessSquare(from) || !isChessSquare(to)) return false;
                void tryMove(from, to);
                return true;
              }}
              onDragPiece={(square) => {
                if (isChessSquare(square)) setSelected(square);
              }}
              onDragCancel={() => setSelected(null)}
              onSquareClick={handleSquare}
              selectedSquare={selected}
              turn={exercise.color}
            />
          </div>
          <div className="errors-actions">
            <Button type="button" variant="outline" onClick={() => {
              setSelected(null);
              setMessage(null);
              setShowSolution(false);
            }}>Ritenta</Button>
            <Button type="button" variant="outline" onClick={() => setShowSolution(true)}>Soluzione</Button>
            <Button type="button" variant="outline" onClick={openGame}>Apri la partita</Button>
            <Button type="button" onClick={nextExercise}>Prossimo</Button>
          </div>
          {showSolution && <p className="errors-message">Mossa migliore: <strong>{exercise.bestSan}</strong></p>}
          {message && <p className="errors-message" role="status">{message}</p>}
        </section>
      )}
    </main>
  );
}
