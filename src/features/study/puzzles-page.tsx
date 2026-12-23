"use client";

import { useEffect, useMemo, useState } from "react";
import { Chess, type Move } from "chess.js";
import { Button } from "@/components/ui/button";
import { GameBoard } from "@/features/game/components/game-board";
import { PromotionDialog } from "@/features/game/components/promotion-dialog";
import {
  getLegalMoves,
  isChessSquare,
  uciToMove,
  type Color,
  type PromotionPiece,
  type Square,
} from "@/lib/chess";
import {
  judgePuzzleMove,
  puzzleProgressSchema,
  puzzlesDataSchema,
  updatePuzzleElo,
  PUZZLE_THEMES,
  type Puzzle,
  type PuzzleDifficulty,
  type PuzzleProgress,
  type PuzzleTheme,
} from "./puzzles";

const PROGRESS_KEY = "chess-studio:puzzle-progress";

function loadProgress(): PuzzleProgress {
  try {
    const raw = localStorage.getItem(PROGRESS_KEY);
    if (!raw) return { elo: 1200, solvedIds: [] };
    const parsed = puzzleProgressSchema.safeParse(JSON.parse(raw));
    return parsed.success ? parsed.data : { elo: 1200, solvedIds: [] };
  } catch {
    return { elo: 1200, solvedIds: [] };
  }
}

function saveProgress(progress: PuzzleProgress): void {
  try {
    localStorage.setItem(PROGRESS_KEY, JSON.stringify(progress));
  } catch {
    // localStorage may be unavailable in privacy modes.
  }
}

function applyUci(game: Chess, uci: string): Move | null {
  if (!/^[a-h][1-8][a-h][1-8][qrbn]?$/u.test(uci)) return null;
  try {
    return game.move({
      from: uci.slice(0, 2),
      to: uci.slice(2, 4),
      ...(uci.length === 5 ? { promotion: uci[4] as PromotionPiece } : {}),
    });
  } catch {
    return null;
  }
}

export function PuzzlesPage() {
  const [puzzles, setPuzzles] = useState<Puzzle[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [theme, setTheme] = useState<PuzzleTheme>("fork");
  const [difficulty, setDifficulty] = useState<PuzzleDifficulty>("easy");
  const [puzzle, setPuzzle] = useState<Puzzle | null>(null);
  const [game, setGame] = useState<Chess | null>(null);
  const [solutionIndex, setSolutionIndex] = useState(1);
  const [myColor, setMyColor] = useState<Color>("w");
  const [selected, setSelected] = useState<Square | null>(null);
  const [promotion, setPromotion] = useState<{
    from: Square;
    to: Square;
    color: Color;
  } | null>(null);
  const [warning, setWarning] = useState<string | null>(null);
  const [hint, setHint] = useState<string | null>(null);
  const [complete, setComplete] = useState(false);
  const [attemptCount, setAttemptCount] = useState(0);
  const [usedHelp, setUsedHelp] = useState(false);
  const [progress, setProgress] = useState<PuzzleProgress>(() => loadProgress());

  useEffect(() => {
    let cancelled = false;
    void fetch("/study/puzzles.json")
      .then(async (response) => {
        if (!response.ok) throw new Error("missing");
        return response.json();
      })
      .then((raw) => {
        if (cancelled) return;
        const parsed = puzzlesDataSchema.safeParse(raw);
        if (!parsed.success) throw new Error("invalid");
        setPuzzles(parsed.data.puzzles);
        const first = parsed.data.puzzles.find(
          (item) => item.theme === "fork" && item.difficulty === "easy",
        );
        if (first) setupPuzzle(first);
      })
      .catch(() => {
        if (!cancelled) setLoadError("I problemi non sono ancora disponibili.");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const filtered = useMemo(
    () => puzzles.filter((item) => item.theme === theme && item.difficulty === difficulty),
    [difficulty, puzzles, theme],
  );

  function setupPuzzle(nextPuzzle: Puzzle) {
    const nextGame = new Chess();
    try {
      nextGame.load(nextPuzzle.fen);
    } catch {
      setWarning("Questo problema non è disponibile.");
      return;
    }
    const opponentMove = nextPuzzle.moves[0];
    if (!opponentMove || !applyUci(nextGame, opponentMove)) {
      setWarning("Questo problema non è disponibile.");
      return;
    }
    setPuzzle(nextPuzzle);
    setGame(nextGame);
    setMyColor(nextGame.turn());
    setSolutionIndex(1);
    setSelected(null);
    setPromotion(null);
    setWarning(null);
    setHint(null);
    setComplete(false);
    setAttemptCount(0);
    setUsedHelp(false);
  }

  function chooseNext() {
    if (filtered.length === 0) {
      setPuzzle(null);
      setGame(null);
      return;
    }
    const unsolved = filtered.filter((item) => !progress.solvedIds.includes(item.id));
    const choices = unsolved.length > 0 ? unsolved : filtered;
    const index = Math.floor(Math.random() * choices.length);
    const next = choices[index] ?? choices[0];
    if (next) setupPuzzle(next);
  }

  function finishPuzzle(candidate: Puzzle) {
    setComplete(true);
    setSelected(null);
    setPromotion(null);
    setWarning(null);

    if (attemptCount === 0 && !usedHelp && !progress.solvedIds.includes(candidate.id)) {
      const nextProgress = {
        elo: updatePuzzleElo(progress.elo, candidate.rating, true),
        solvedIds: [...progress.solvedIds, candidate.id],
      };
      setProgress(nextProgress);
      saveProgress(nextProgress);
    }
  }

  function playMove(from: Square, to: Square, promotionPiece?: PromotionPiece): boolean {
    if (!puzzle || !game || complete) return false;
    const candidates = getLegalMoves(game, from).filter((move) => move.to === to);
    if (candidates.length === 0) return false;
    if (candidates.some((move) => move.promotion) && !promotionPiece) {
      const piece = game.get(from);
      if (!piece) return false;
      setPromotion({ from, to, color: piece.color });
      return true;
    }

    let candidateGame = new Chess(game.fen());
    let candidate;
    try {
      candidate = candidateGame.move({
        from,
        to,
        ...(promotionPiece ? { promotion: promotionPiece } : {}),
      });
    } catch {
      return false;
    }
    const candidateUci = `${candidate.from}${candidate.to}${candidate.promotion ?? ""}`;
    const judgement = judgePuzzleMove(
      puzzle,
      solutionIndex,
      candidateUci,
      candidateGame.isCheckmate(),
    );
    if (judgement === "wrong") {
      setAttemptCount((value) => value + 1);
      setWarning("Mossa sbagliata. Riprova.");
      setSelected(null);
      setPromotion(null);
      return true;
    }

    candidateGame = new Chess(candidateGame.fen());
    setGame(candidateGame);
    setSelected(null);
    setPromotion(null);
    setWarning(null);
    setHint(null);

    let nextIndex = solutionIndex + 1;
    if (candidateGame.isCheckmate() || nextIndex >= puzzle.moves.length) {
      finishPuzzle(puzzle);
      return true;
    }

    const opponentUci = puzzle.moves[nextIndex];
    if (opponentUci) {
      if (!applyUci(candidateGame, opponentUci)) {
        setWarning("La risposta dell'avversario non è disponibile.");
        return true;
      }
      nextIndex += 1;
    }
    setSolutionIndex(nextIndex);
    setGame(new Chess(candidateGame.fen()));
    return true;
  }

  function selectSquare(square: Square) {
    if (!game || complete || game.turn() !== myColor) return;
    if (selected && selected !== square) {
      if (playMove(selected, square)) return;
    }
    const piece = game.get(square);
    setSelected(piece?.color === game.turn() ? square : null);
  }

  function showHint() {
    if (!puzzle || !game) return;
    setUsedHelp(true);
    const nextMove = puzzle.moves[solutionIndex];
    if (!nextMove) return;
    const move = uciToMove(game.fen(), nextMove);
    setHint(move ? `Suggerimento: cerca una continuazione come ${move.san}.` : "Suggerimento: controlla prima i pezzi attivi.");
  }

  function showSolution() {
    if (!puzzle || !game) return;
    setUsedHelp(true);
    const solvedGame = new Chess(game.fen());
    for (let index = solutionIndex; index < puzzle.moves.length; index += 1) {
      const move = puzzle.moves[index];
      if (move && !applyUci(solvedGame, move)) break;
    }
    setGame(solvedGame);
    setComplete(true);
    setSelected(null);
    setHint(null);
  }

  const legalMoves = game && selected ? getLegalMoves(game, selected) : [];

  return (
    <main className="study-page">
      <header className="study-heading">
        <p className="eyebrow">STUDIA</p>
        <h1>Tattiche</h1>
      </header>

      <div className="puzzle-controls">
        <label>
          Tema
          <select value={theme} onChange={(event) => {
            const nextTheme = event.target.value as PuzzleTheme;
            setTheme(nextTheme);
            setPuzzle(null);
            setGame(null);
            const next = puzzles.find(
              (item) => item.theme === nextTheme && item.difficulty === difficulty,
            );
            if (next) setupPuzzle(next);
          }}>
            {PUZZLE_THEMES.map((item) => (
              <option key={item} value={item}>
                {item === "fork" ? "Attacco doppio"
                  : item === "pin" ? "Inchiodatura"
                    : item === "skewer" ? "Infilata"
                      : item === "discoveredAttack" ? "Attacco di scoperta"
                        : item === "mateIn1" ? "Matto in 1"
                          : "Matto in 2"}
              </option>
            ))}
          </select>
        </label>
        <label>
          Difficoltà
          <select value={difficulty} onChange={(event) => {
            const nextDifficulty = event.target.value as PuzzleDifficulty;
            setDifficulty(nextDifficulty);
            setPuzzle(null);
            setGame(null);
            const next = puzzles.find(
              (item) => item.theme === theme && item.difficulty === nextDifficulty,
            );
            if (next) setupPuzzle(next);
          }}>
            <option value="easy">Facile</option>
            <option value="medium">Media</option>
            <option value="hard">Difficile</option>
          </select>
        </label>
      </div>

      <div className="puzzle-score" aria-live="polite">
        <span>Elo: <strong>{progress.elo}</strong></span>
        <span>Risolti: <strong>{progress.solvedIds.length}</strong></span>
      </div>

      {loading ? (
        <p>Carico i problemi…</p>
      ) : loadError ? (
        <p role="alert">{loadError}</p>
      ) : !puzzle || !game ? (
        <p role="alert">Nessun problema disponibile per questa scelta.</p>
      ) : (
        <div className="puzzle-layout">
          <section className="puzzle-board-column" aria-label="Scacchiera dei problemi">
            <div className="study-board">
              <GameBoard
                fen={game.fen()}
                flipped={myColor === "b"}
                isGameOver={complete}
                interactionLocked={complete || game.turn() !== myColor}
                legalMoves={complete ? [] : legalMoves}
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
            <div className="puzzle-actions">
              <Button variant="outline" onClick={showHint} disabled={complete}>Suggerimento</Button>
              <Button variant="outline" onClick={showSolution} disabled={complete}>Soluzione</Button>
              <Button onClick={chooseNext}>Prossimo</Button>
            </div>
          </section>
          <aside className="puzzle-panel" aria-live="polite">
            {warning && <p className="study-warning" role="alert">{warning}</p>}
            {hint && <p className="study-suggestion">{hint}</p>}
            {complete && <p><strong>Problema risolto.</strong></p>}
            {puzzle && <p>Rating: {puzzle.rating}</p>}
          </aside>
        </div>
      )}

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
