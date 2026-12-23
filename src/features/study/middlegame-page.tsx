"use client";

import { useMemo, useState } from "react";
import { Chess, type Move } from "chess.js";
import { Button } from "@/components/ui/button";
import { GameBoard } from "@/features/game/components/game-board";
import {
  getLegalMoves,
  isChessSquare,
  type PromotionPiece,
  type Square,
} from "@/lib/chess";
import { PromotionDialog } from "@/features/game/components/promotion-dialog";
import { MIDDLEGAME_THEMES } from "./middlegame-data";

export function MiddlegamePage() {
  const [themeId, setThemeId] = useState(MIDDLEGAME_THEMES[0]!.id);
  const [positionIndex, setPositionIndex] = useState(0);
  const theme = MIDDLEGAME_THEMES.find((item) => item.id === themeId) ?? MIDDLEGAME_THEMES[0]!;
  const position = theme.positions[positionIndex] ?? theme.positions[0]!;
  const [game, setGame] = useState(() => new Chess(position.fen));
  const [selected, setSelected] = useState<Square | null>(null);
  const [promotion, setPromotion] = useState<{
    from: Square;
    to: Square;
    color: "w" | "b";
  } | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [solved, setSolved] = useState(false);

  const flipped = game.turn() === "b";
  const legalMoves = useMemo(
    () => selected ? getLegalMoves(game, selected) : [],
    [game, selected],
  );

  function chooseTheme(id: string) {
    const nextTheme = MIDDLEGAME_THEMES.find((item) => item.id === id);
    if (!nextTheme) return;
    setThemeId(id);
    setPositionIndex(0);
    const nextPosition = nextTheme.positions[0]!;
    setGame(new Chess(nextPosition.fen));
    setSelected(null);
    setPromotion(null);
    setFeedback(null);
    setSolved(false);
  }

  function choosePosition(index: number) {
    const nextPosition = theme.positions[index];
    if (!nextPosition) return;
    setPositionIndex(index);
    setGame(new Chess(nextPosition.fen));
    setSelected(null);
    setPromotion(null);
    setFeedback(null);
    setSolved(false);
  }

  function nextPosition() {
    if (positionIndex + 1 < theme.positions.length) {
      choosePosition(positionIndex + 1);
    } else {
      const themeIndex = MIDDLEGAME_THEMES.findIndex((item) => item.id === theme.id);
      const nextTheme = MIDDLEGAME_THEMES[themeIndex + 1];
      if (nextTheme) chooseTheme(nextTheme.id);
    }
  }

  function playMove(from: Square, to: Square, promotionPiece?: PromotionPiece): boolean {
    if (solved) return false;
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
    const uci = `${candidate.from}${candidate.to}${candidate.promotion ?? ""}`;
    if (uci === position.solution) {
      setGame(new Chess(game.fen()));
      setFeedback("Corretto.");
      setSolved(true);
    } else {
      setGame(new Chess(game.fen()));
      setFeedback("Non è il piano previsto. Riprova.");
      setGame(new Chess(position.fen));
    }
    setSelected(null);
    setPromotion(null);
    return true;
  }

  function selectSquare(square: Square) {
    if (selected && selected !== square) {
      if (playMove(selected, square)) return;
    }
    const piece = game.get(square);
    setSelected(piece?.color === game.turn() ? square : null);
  }

  return (
    <main className="study-page">
      <header className="study-heading">
        <p className="eyebrow">STUDIA</p>
        <h1>Mediogioco</h1>
      </header>

      <div className="middlegame-themes" role="tablist" aria-label="Temi">
        {MIDDLEGAME_THEMES.map((item) => (
          <Button
            key={item.id}
            variant="outline"
            role="tab"
            aria-selected={item.id === theme.id}
            onClick={() => chooseTheme(item.id)}
          >
            {item.name}
          </Button>
        ))}
      </div>

      <div className="middlegame-layout">
        <aside className="middlegame-positions" aria-label="Posizioni">
          {theme.positions.map((item, index) => (
            <button
              type="button"
              key={item.id}
              className={`study-opening-option${index === positionIndex ? " study-opening-option--active" : ""}`}
              aria-pressed={index === positionIndex}
              onClick={() => choosePosition(index)}
            >
              <strong>{item.title}</strong>
            </button>
          ))}
        </aside>

        <section className="middlegame-workspace">
          <div className="study-board">
            <GameBoard
              fen={game.fen()}
              flipped={flipped}
              isGameOver={solved}
              interactionLocked={solved}
              legalMoves={solved ? [] : legalMoves}
              highlightSquares={position.highlightedSquares}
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
              arrows={position.arrows}
            />
          </div>
          <div className="middlegame-panel" aria-live="polite">
            <p>{theme.explanation}</p>
            <h2>{position.question}</h2>
            <p>{position.explanation}</p>
            {feedback && <p className={solved ? "middlegame-correct" : "study-warning"}>{feedback}</p>}
            {solved && <Button onClick={nextPosition}>Prossimo</Button>}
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
