"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Chess, type Move } from "chess.js";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { GameBoard } from "@/features/game/components/game-board";
import { PromotionDialog } from "@/features/game/components/promotion-dialog";
import { useBotEngine } from "@/features/game/use-bot-engine";
import { strengthForLevel } from "@/features/game/bot-strength";
import { UciEngine } from "@/lib/engine";
import {
  getLegalMoves,
  isChessSquare,
  uciToMove,
  type ChessMoveRecord,
  type Color,
  type PromotionPiece,
  type Square,
} from "@/lib/chess";
import { ENDGAME_POSITIONS, judgeEndgameStatus, type EndgamePosition } from "./endgames";

const progressSchema = z.object({
  completedIds: z.array(z.string()),
});

const PROGRESS_KEY = "chess-studio:endgame-progress";

function loadCompleted(): string[] {
  try {
    const raw = localStorage.getItem(PROGRESS_KEY);
    if (!raw) return [];
    const parsed = progressSchema.safeParse(JSON.parse(raw));
    return parsed.success ? parsed.data.completedIds : [];
  } catch {
    return [];
  }
}

function saveCompleted(completedIds: string[]): void {
  try {
    localStorage.setItem(PROGRESS_KEY, JSON.stringify({ completedIds }));
  } catch {
    // localStorage may be unavailable in privacy modes.
  }
}

function replayPosition(position: EndgamePosition, moves: readonly ChessMoveRecord[]): Chess {
  const game = new Chess();
  game.load(position.fen);
  for (const move of moves) {
    game.move(move);
  }
  return game;
}

export function EndgamesPage() {
  const [position, setPosition] = useState<EndgamePosition>(ENDGAME_POSITIONS[0]!);
  const [game, setGame] = useState(() => new Chess(ENDGAME_POSITIONS[0]!.fen));
  const [moveSequence, setMoveSequence] = useState<ChessMoveRecord[]>([]);
  const [selected, setSelected] = useState<Square | null>(null);
  const [promotion, setPromotion] = useState<{
    from: Square;
    to: Square;
    color: Color;
  } | null>(null);
  const [hint, setHint] = useState<string | null>(null);
  const [evaluationCp, setEvaluationCp] = useState<number | undefined>();
  const [completedIds, setCompletedIds] = useState<string[]>(() => loadCompleted());
  const [humanColor, setHumanColor] = useState<Color>(() =>
    new Chess(ENDGAME_POSITIONS[0]!.fen).turn(),
  );
  const botColor: Color = humanColor === "w" ? "b" : "w";
  const strength = useMemo(() => strengthForLevel(6), []);

  const applyBotMove = useCallback((move: ChessMoveRecord) => {
    setMoveSequence((current) => {
      const next = [...current, move];
      setGame(replayPosition(position, next));
      return next;
    });
  }, [position]);

  const status = judgeEndgameStatus({
    game,
    objective: position.objective,
    playerColor: humanColor,
    evaluationCp,
  });
  const isGameOver = status.kind !== "active";

  const { isThinking } = useBotEngine({
    enabled: true,
    botColor,
    strength,
    moves: moveSequence,
    turn: game.turn(),
    isGameOver,
    onMove: applyBotMove,
  });

  useEffect(() => {
    if (status.kind !== "success" || completedIds.includes(position.id)) return;
    queueMicrotask(() => {
      setCompletedIds((current) => {
        if (current.includes(position.id)) return current;
        const next = [...current, position.id];
        saveCompleted(next);
        return next;
      });
    });
  }, [completedIds, position.id, status.kind]);

  useEffect(() => {
    if (isGameOver) return;
    let cancelled = false;
    const engine = new UciEngine();
    void engine.analyse(game.fen(), { depth: 12, multiPv: 1 }).then((lines) => {
      if (cancelled) return;
      const line = lines[0];
      if (line?.mate !== undefined) {
        setEvaluationCp(line.mate === 0 ? 0 : (line.mate > 0 ? 500 : -500));
      } else {
        setEvaluationCp(line?.cp);
      }
    }).finally(() => engine.dispose());
    return () => {
      cancelled = true;
      engine.dispose();
    };
  }, [game, isGameOver]);

  function choosePosition(next: EndgamePosition) {
    setPosition(next);
    const nextGame = new Chess(next.fen);
    setHumanColor(nextGame.turn());
    setGame(nextGame);
    setMoveSequence([]);
    setSelected(null);
    setPromotion(null);
    setHint(null);
    setEvaluationCp(undefined);
  }

  function restart() {
    choosePosition(position);
  }

  function undo() {
    if (moveSequence.length === 0) return;
    const history = game.history({ verbose: true });
    const last = history.at(-1);
    const target = last?.color === humanColor
      ? Math.max(0, moveSequence.length - 1)
      : Math.max(0, moveSequence.length - 2);
    const next = moveSequence.slice(0, target);
    setMoveSequence(next);
    setGame(replayPosition(position, next));
    setSelected(null);
    setPromotion(null);
    setHint(null);
    setEvaluationCp(undefined);
  }

  async function showHint() {
    setHint("Calcolo un suggerimento…");
    const engine = new UciEngine();
    try {
      const lines = await engine.analyse(game.fen(), { depth: 12, multiPv: 1 });
      const line = lines[0];
      if (!line) {
        setHint("Controlla prima re e pedoni, poi cerchi il tempo utile.");
        return;
      }
      const move = uciToMove(game.fen(), line.move);
      setHint(move ? `Suggerimento: considera ${move.san}.` : "Controlla re e pedoni prima di avanzare.");
    } catch {
      setHint("Controlla re e pedoni prima di avanzare.");
    } finally {
      engine.dispose();
    }
  }

  function playMove(from: Square, to: Square, promotionPiece?: PromotionPiece): boolean {
    if (isGameOver || isThinking || game.turn() !== humanColor) return false;
    const candidates = getLegalMoves(game, from).filter((move) => move.to === to);
    if (candidates.length === 0) return false;
    if (candidates.some((move) => move.promotion) && !promotionPiece) {
      const piece = game.get(from);
      if (!piece) return false;
      setPromotion({ from, to, color: piece.color });
      return true;
    }

    let candidate: Move;
    try {
      candidate = game.move({
        from,
        to,
        ...(promotionPiece ? { promotion: promotionPiece } : {}),
      });
    } catch {
      return false;
    }
    const next = [...moveSequence, {
      from: candidate.from,
      to: candidate.to,
      ...(candidate.promotion && ["q","r","b","n"].includes(candidate.promotion)
        ? { promotion: candidate.promotion as PromotionPiece }
        : {}),
    }];
    setMoveSequence(next);
    setGame(replayPosition(position, next));
    setSelected(null);
    setPromotion(null);
    setHint(null);
    setEvaluationCp(undefined);
    return true;
  }

  function selectSquare(square: Square) {
    if (isGameOver || isThinking || game.turn() !== humanColor) return;
    if (selected && selected !== square) {
      if (playMove(selected, square)) return;
    }
    const piece = game.get(square);
    setSelected(piece?.color === game.turn() ? square : null);
  }

  const legalMoves = selected ? getLegalMoves(game, selected) : [];
  const statusMessage =
    status.kind === "success"
      ? position.objective === "win"
        ? "Obiettivo raggiunto: matto."
        : "Obiettivo raggiunto: patta."
      : status.kind === "failure"
        ? status.reason === "valutazione-pari"
          ? "Non hai raggiunto la vittoria: la valutazione è tornata pari."
          : status.reason === "patta-sbagliata"
            ? "Questo obiettivo richiede il matto."
            : "Hai subito il matto o non hai mantenuto la vittoria."
        : isThinking
          ? "Stockfish sta giocando…"
          : "La tua mossa.";

  return (
    <main className="study-page">
      <header className="study-heading">
        <p className="eyebrow">STUDIA</p>
        <h1>Finali</h1>
      </header>

      <div className="endgame-layout">
        <aside className="endgame-list" aria-label="Posizioni di finale">
          {ENDGAME_POSITIONS.map((item) => (
            <button
              type="button"
              key={item.id}
              className={`study-opening-option${item.id === position.id ? " study-opening-option--active" : ""}`}
              aria-pressed={item.id === position.id}
              onClick={() => choosePosition(item)}
            >
              <strong>{item.title}</strong>
              {completedIds.includes(item.id) && <span>Completata</span>}
            </button>
          ))}
        </aside>

        <section className="endgame-workspace">
          <div className="study-board">
            <GameBoard
              fen={game.fen()}
              flipped={humanColor === "b"}
              isGameOver={isGameOver}
              interactionLocked={isGameOver || isThinking || game.turn() !== humanColor}
              legalMoves={legalMoves}
              onDropPiece={(from, to) => playMove(from as Square, to as Square)}
              onDragPiece={(square) => {
                if (isChessSquare(square)) setSelected(square);
              }}
              onDragCancel={() => setSelected(null)}
              onSquareClick={(square) => {
                if (isChessSquare(square)) selectSquare(square);
              }}
              selectedSquare={selected}
              turn={game.turn()}
              arrows={[]}
            />
          </div>
          <div className="endgame-panel" aria-live="polite">
            <h2>{position.title}</h2>
            <p>{position.explanation}</p>
            <p><strong>{statusMessage}</strong></p>
            {hint && <p className="study-suggestion">{hint}</p>}
            <div className="puzzle-actions">
              <Button variant="outline" onClick={restart}>Ricomincia</Button>
              <Button variant="outline" onClick={() => void showHint()} disabled={isGameOver}>Suggerimento</Button>
              <Button variant="outline" onClick={undo} disabled={moveSequence.length === 0}>Annulla</Button>
            </div>
          </div>
        </section>
      </div>

      <PromotionDialog
        request={promotion}
        onChoose={(piece) => {
          if (promotion) playMove(promotion.from, promotion.to, piece);
        }}
        onClose={() => setPromotion(null)}
      />
    </main>
  );
}
