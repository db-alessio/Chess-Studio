"use client";

import { useMemo, useState } from "react";
import { Chess, type Move } from "chess.js";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { GameBoard } from "@/features/game/components/game-board";
import { PromotionDialog } from "@/features/game/components/promotion-dialog";
import {
  getLegalMoves,
  isChessSquare,
  OPENINGS,
  type Color,
  type PromotionPiece,
  type Square,
} from "@/lib/chess";
import type { Opening } from "@/lib/chess";
import { getMoveExplanation, getOpeningIntroduction } from "./opening-explanations";
import { getOpeningAppMove, judgeTrainingMove } from "./opening-training";

const progressSchema = z.record(z.string(), z.object({
  completed: z.boolean(),
  attempts: z.number().int().nonnegative(),
  lastAttemptAt: z.string(),
}));

type OpeningProgress = z.infer<typeof progressSchema>;

const PROGRESS_KEY = "chess-studio:opening-progress";

function loadProgress(): OpeningProgress {
  try {
    const raw = localStorage.getItem(PROGRESS_KEY);
    if (!raw) return {};
    const parsed = progressSchema.safeParse(JSON.parse(raw));
    return parsed.success ? parsed.data : {};
  } catch {
    return {};
  }
}

function saveProgress(progress: OpeningProgress): void {
  try {
    localStorage.setItem(PROGRESS_KEY, JSON.stringify(progress));
  } catch {
    // localStorage may be unavailable in privacy modes.
  }
}

export function OpeningsPage() {
  const [side, setSide] = useState<"w" | "b">("w");
  const [mode, setMode] = useState<"learn" | "train">("learn");
  const [selectedId, setSelectedId] = useState(OPENINGS.find((opening) => opening.side === "w")?.id ?? "");
  const opening = OPENINGS.find((item) => item.id === selectedId) ?? OPENINGS[0]!;
  const [learnIndex, setLearnIndex] = useState(-1);
  const [trainingGame, setTrainingGame] = useState<Chess | null>(null);
  const [trainingStep, setTrainingStep] = useState(0);
  const [trainingSelected, setTrainingSelected] = useState<Square | null>(null);
  const [trainingPromotion, setTrainingPromotion] = useState<{
    from: Square;
    to: Square;
    color: Color;
  } | null>(null);
  const [trainingWarning, setTrainingWarning] = useState<string | null>(null);
  const [trainingSuggestion, setTrainingSuggestion] = useState<string | null>(null);
  const [progress, setProgress] = useState<OpeningProgress>(() => loadProgress());

  const filteredOpenings = useMemo(
    () => OPENINGS.filter((item) => item.side === side),
    [side],
  );

  function replayOpening(target: Opening, index: number): { chess: Chess; lastMove: Move | null } {
    const chess = new Chess();
    let lastMove: Move | null = null;
    for (let ply = 0; ply <= index; ply += 1) {
      const san = target.moves[ply];
      if (!san) break;
      lastMove = chess.move(san);
    }
    return { chess, lastMove };
  }

  const learned = replayOpening(opening, learnIndex);
  const learnLastMove = learned.lastMove;
  const learnFen = learned.chess.fen();

  function chooseOpening(openingId: string) {
    setSelectedId(openingId);
    setLearnIndex(-1);
    setTrainingGame(null);
    setTrainingStep(0);
    setTrainingWarning(null);
    setTrainingSuggestion(null);
  }

  function chooseSide(nextSide: "w" | "b") {
    setSide(nextSide);
    const first = OPENINGS.find((item) => item.side === nextSide);
    if (first) chooseOpening(first.id);
  }

  function startTraining() {
    const game = new Chess();
    let step = 0;
    const active = game;
    if (opening.side === "b") {
      const reply = opening.moves[0];
      if (reply) {
        active.move(reply);
        step = 1;
      }
    }
    setTrainingGame(active);
    setTrainingStep(step);
    setTrainingSelected(null);
    setTrainingPromotion(null);
    setTrainingWarning(null);
    setTrainingSuggestion(null);
  }

  function recordAttempt(completed: boolean) {
    const previous = progress[opening.id];
    const next: OpeningProgress = {
      ...progress,
      [opening.id]: {
        completed: previous?.completed === true || completed,
        attempts: (previous?.attempts ?? 0) + 1,
        lastAttemptAt: new Date().toISOString(),
      },
    };
    setProgress(next);
    saveProgress(next);
  }

  function applyAppReplies(game: Chess, step: number): { game: Chess; step: number } {
    const active = game;
    let nextStep = step;
    let reply = getOpeningAppMove(opening, nextStep, opening.side);
    while (reply) {
      active.move(reply);
      nextStep += 1;
      reply = getOpeningAppMove(opening, nextStep, opening.side);
    }
    return { game: active, step: nextStep };
  }

  function playTrainingMove(from: Square, to: Square, promotion?: PromotionPiece): boolean {
    if (!trainingGame || trainingGame.isGameOver()) return false;
    if (trainingGame.turn() !== opening.side) return false;
    const candidates = getLegalMoves(trainingGame, from).filter((move) => move.to === to);
    if (candidates.length === 0) return false;
    if (candidates.some((move) => move.promotion) && !promotion) {
      const piece = trainingGame.get(from);
      if (!piece) return false;
      setTrainingPromotion({ from, to, color: piece.color });
      return true;
    }

    let candidateGame: Chess;
    try {
      candidateGame = new Chess(trainingGame.fen());
      const move = candidateGame.move({
        from,
        to,
        ...(promotion ? { promotion } : {}),
      });
      const judgement = judgeTrainingMove(opening, trainingStep, move.san);
      if (judgement.kind === "wrong") {
        setTrainingWarning("Mossa sbagliata. Riprova.");
        setTrainingSuggestion(null);
        recordAttempt(false);
        setTrainingSelected(null);
        setTrainingPromotion(null);
        return true;
      }

      const replied = applyAppReplies(candidateGame, judgement.step);
      setTrainingGame(replied.game);
      setTrainingStep(replied.step);
      setTrainingSelected(null);
      setTrainingPromotion(null);
      setTrainingWarning(null);
      setTrainingSuggestion(null);

      if (judgement.kind === "complete" || replied.step >= opening.moves.length) {
        recordAttempt(true);
      }
      return true;
    } catch {
      return false;
    }
  }

  function selectTrainingSquare(square: Square) {
    if (!trainingGame || trainingGame.turn() !== opening.side) return;
    if (trainingSelected && trainingSelected !== square) {
      if (playTrainingMove(trainingSelected, square)) return;
    }
    const piece = trainingGame.get(square);
    setTrainingSelected(piece?.color === trainingGame.turn() ? square : null);
  }

  const trainingLegalMoves = trainingGame && trainingSelected
    ? getLegalMoves(trainingGame, trainingSelected)
    : [];
  const trainingComplete = trainingStep >= opening.moves.length;

  return (
    <main className="study-page">
      <header className="study-heading">
        <p className="eyebrow">STUDIA</p>
        <h1>Aperture</h1>
      </header>

      <div className="study-side-selectors">
        <div className="study-mode-tabs" role="tablist" aria-label="Modalità">
          <Button role="tab" aria-selected={mode === "learn"} onClick={() => setMode("learn")}>Impara</Button>
          <Button role="tab" aria-selected={mode === "train"} onClick={() => setMode("train")}>Allenati</Button>
        </div>
        <div className="study-side-tabs" aria-label="Colore">
          <Button
            variant="outline"
            aria-pressed={side === "w"}
            onClick={() => chooseSide("w")}
          >
            Bianco
          </Button>
          <Button
            variant="outline"
            aria-pressed={side === "b"}
            onClick={() => chooseSide("b")}
          >
            Nero
          </Button>
        </div>
      </div>

      <div className="study-openings-layout">
        <aside className="study-opening-list" aria-label="Linee di apertura">
          {filteredOpenings.map((item) => (
            <button
              type="button"
              key={item.id}
              className={`study-opening-option${item.id === opening.id ? " study-opening-option--active" : ""}`}
              aria-pressed={item.id === opening.id}
              onClick={() => chooseOpening(item.id)}
            >
              <strong>{item.name}</strong>
              {progress[item.id]?.completed && <span>Completata</span>}
            </button>
          ))}
        </aside>

        <section className="study-opening-workspace">
          {mode === "learn" ? (
            <>
              <div className="study-board">
                <GameBoard
                  fen={learnFen}
                  flipped={side === "b"}
                  isGameOver={true}
                  interactionLocked={true}
                  legalMoves={[]}
                  lastMove={learnLastMove ?? undefined}
                  onDropPiece={() => false}
                  onDragPiece={() => undefined}
                  onDragCancel={() => undefined}
                  onSquareClick={() => undefined}
                  selectedSquare={null}
                  turn={learnIndex < 0 ? "w" : (learnIndex % 2 === 0 ? "b" : "w")}
                  arrows={[]}
                />
              </div>
              <div className="study-learn-controls">
                <Button
                  variant="outline"
                  onClick={() => setLearnIndex((value) => Math.max(-1, value - 1))}
                  disabled={learnIndex < 0}
                >
                  Indietro
                </Button>
                <p>
                  {learnIndex < 0
                    ? getOpeningIntroduction(opening)
                    : getMoveExplanation(opening, learnIndex, opening.moves[learnIndex])}
                </p>
                <Button
                  onClick={() => setLearnIndex((value) => Math.min(opening.moves.length - 1, value + 1))}
                  disabled={learnIndex >= opening.moves.length - 1}
                >
                  Avanti
                </Button>
              </div>
            </>
          ) : (
            <>
              {trainingGame ? (
                <>
                  <div className="study-board">
                    <GameBoard
                      fen={trainingGame.fen()}
                      flipped={opening.side === "b"}
                      isGameOver={trainingComplete}
                      interactionLocked={
                        trainingComplete
                        || trainingGame.turn() !== opening.side
                      }
                      legalMoves={trainingLegalMoves}
                      onDropPiece={(from, to) =>
                        playTrainingMove(from as Square, to as Square)
                      }
                      onDragPiece={(square) => {
                        if (isChessSquare(square)) setTrainingSelected(square);
                      }}
                      onDragCancel={() => setTrainingSelected(null)}
                      onSquareClick={(square) => {
                        if (isChessSquare(square)) selectTrainingSquare(square);
                      }}
                      selectedSquare={trainingSelected}
                      turn={trainingGame.turn()}
                      arrows={[]}
                    />
                  </div>
                  {trainingWarning && <p className="study-warning" role="alert">{trainingWarning}</p>}
                  {trainingSuggestion && <p className="study-suggestion">{trainingSuggestion}</p>}
                  {trainingComplete ? (
                    <div className="study-training-actions">
                      <p><strong>Linea completata.</strong></p>
                      <Button onClick={startTraining}>Ricomincia</Button>
                    </div>
                  ) : (
                    <div className="study-training-actions">
                      <Button
                        variant="outline"
                        onClick={() => {
                          const expected = opening.moves[trainingStep];
                          setTrainingSuggestion(expected ? `Suggerimento: considera ${expected}.` : null);
                        }}
                      >
                        Suggerimento
                      </Button>
                    </div>
                  )}
                </>
              ) : (
                <div className="study-start-training">
                  <p>Allenerai questa linea giocando con il {opening.side === "w" ? "Bianco" : "Nero"}.</p>
                  <Button onClick={startTraining}>Inizia allenamento</Button>
                </div>
              )}
            </>
          )}
        </section>
      </div>

      <PromotionDialog
        request={trainingPromotion}
        onChoose={(piece) => {
          if (trainingPromotion) {
            playTrainingMove(trainingPromotion.from, trainingPromotion.to, piece);
          }
        }}
        onClose={() => setTrainingPromotion(null)}
      />
    </main>
  );
}
