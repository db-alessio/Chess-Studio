"use client";

import {
  ArrowLeftRight,
  Check,
  Crown,
  Plus,
  RotateCcw,
  Undo2,
  Users,
} from "lucide-react";
import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { getGameOutcome } from "@/lib/chess";
import { GameBoard } from "./components/game-board";
import { MoveList } from "./components/move-list";
import { PlayerStrip } from "./components/player-strip";
import { PromotionDialog } from "./components/promotion-dialog";
import { useLocalGame } from "./use-local-game";

function colorName(color: "w" | "b"): string {
  return color === "w" ? "Bianco" : "Nero";
}

function outcomeLabel(outcome: ReturnType<typeof getGameOutcome>): string {
  if (outcome.type === "checkmate") {
    return `Scacco matto — vince il ${colorName(outcome.winner)}`;
  }

  if (outcome.type === "draw") {
    const reasons = {
      stalemate: "Patta per stallo",
      "threefold-repetition": "Patta per ripetizione",
      "fifty-move-rule": "Patta per la regola delle 50 mosse",
      "insufficient-material": "Patta per materiale insufficiente",
      draw: "Partita patta",
    };
    return reasons[outcome.reason];
  }

  return outcome.inCheck
    ? `Scacco — muove il ${colorName(outcome.turn)}`
    : `Muove il ${colorName(outcome.turn)}`;
}

export function GameScreen() {
  const [isFlipped, setIsFlipped] = useState(false);
  const {
    checkedKing,
    cancelPromotion,
    choosePromotion,
    clearSelection,
    dropPiece,
    dragPiece,
    game,
    history,
    legalMoves,
    outcome,
    promotionRequest,
    selectSquare,
    selectedSquare,
    resetGame,
    undoMove,
  } = useLocalGame();
  const lastMove = history.at(-1);
  const isGameOver = outcome.type !== "active";

  return (
    <main className="app-shell">
      <header className="app-header">
        <div className="brand-lockup">
          <div className="brand-mark" aria-hidden="true">
            <Crown size={19} strokeWidth={1.7} />
          </div>
          <div>
            <p className="brand-name">Chess Studio</p>
            <p className="brand-caption">Il piacere di una partita, senza distrazioni</p>
          </div>
        </div>
        <div className="local-badge">
          <span className="local-indicator" />
          <span>PARTITA LOCALE</span>
          <span className="local-divider" />
          <Users size={14} aria-hidden="true" />
          <span>2 giocatori</span>
        </div>
      </header>

      <div className="game-heading">
        <div>
          <p className="eyebrow">ALLO STESSO DISPOSITIVO</p>
          <h1>La scacchiera è vostra.</h1>
          <p className="heading-subtitle">
            Fate una mossa a turno e passate il dispositivo.
          </p>
        </div>
        <Badge variant="outline" className="game-mode-badge">
          <span className="badge-dot" />
          Nessun orologio
        </Badge>
      </div>

      <div className="game-layout">
        <section className="board-column" aria-label="Partita">
          <PlayerStrip
            color="b"
            isActive={outcome.type === "active" && outcome.turn === "b"}
            isWinner={outcome.type === "checkmate" && outcome.winner === "b"}
            isGameOver={isGameOver}
          />

          <div className="board-frame" role="group" aria-label="Scacchiera">
            <GameBoard
              checkedKing={checkedKing}
              flipped={isFlipped}
              fen={game.fen()}
              isGameOver={isGameOver}
              legalMoves={legalMoves}
              lastMove={lastMove}
              onDropPiece={dropPiece}
              onDragPiece={dragPiece}
              onDragCancel={clearSelection}
              onSquareClick={selectSquare}
              selectedSquare={selectedSquare}
              turn={game.turn()}
            />
          </div>

          <PlayerStrip
            color="w"
            isActive={outcome.type === "active" && outcome.turn === "w"}
            isWinner={outcome.type === "checkmate" && outcome.winner === "w"}
            isGameOver={isGameOver}
          />
          <p className="board-hint">
            <span className="hint-dot" />
            Seleziona un pezzo, poi una casa evidenziata
          </p>
        </section>

        <aside className="game-sidebar">
          <Card className="game-card">
            <CardHeader className="game-card-header">
              <div>
                <p className="eyebrow">STATO DELLA PARTITA</p>
                <CardTitle className="game-card-title">
                  {isGameOver ? "Partita terminata" : "Partita in corso"}
                </CardTitle>
              </div>
              <span className={`turn-indicator${isGameOver ? " turn-indicator--finished" : ""}`} />
            </CardHeader>
            <CardContent className="game-card-content">
              <div className="outcome-banner" role="status" aria-live="polite">
                <span className={`outcome-icon${isGameOver ? " outcome-icon--finished" : ""}`}>
                  {outcome.type === "checkmate" ? (
                    <Crown size={17} />
                  ) : outcome.type === "active" && outcome.inCheck ? (
                    <Check size={17} />
                  ) : (
                    <ArrowLeftRight size={17} />
                  )}
                </span>
                <span>{outcomeLabel(outcome)}</span>
              </div>

              <MoveList history={history} />

              <div className="game-actions">
                <Button className="new-game-button" onClick={resetGame}>
                  <Plus aria-hidden="true" />
                  Nuova partita
                </Button>
                <div className="secondary-actions">
                  <Button
                    variant="outline"
                    className="action-button"
                    onClick={undoMove}
                    disabled={history.length === 0}
                  >
                    <Undo2 aria-hidden="true" />
                    Annulla
                  </Button>
                  <Button
                    variant="outline"
                    className="action-button rotate-button"
                    onClick={() => setIsFlipped((flipped) => !flipped)}
                    aria-pressed={isFlipped}
                  >
                    <RotateCcw aria-hidden="true" />
                    Ruota
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          <div className="privacy-note">
            <span className="privacy-icon" aria-hidden="true">✦</span>
            <p>
              <strong>Solo voi, la scacchiera e una sfida.</strong>
              <span>Nessun account. Nessuna partita online.</span>
            </p>
          </div>
        </aside>
      </div>

      <PromotionDialog
        request={promotionRequest}
        onChoose={choosePromotion}
        onClose={cancelPromotion}
      />
    </main>
  );
}
