"use client";

import {
  ArrowLeftRight,
  Check,
  Crown,
  Flag,
  Play,
  Plus,
  RotateCcw,
  Undo2,
} from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { useActiveGameStatus } from "@/components/app-shell";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { getGameOutcome } from "@/lib/chess";
import type { ChessMoveRecord, Color } from "@/lib/chess";
import { GameBoard } from "./components/game-board";
import { MoveList } from "./components/move-list";
import { PlayerStrip } from "./components/player-strip";
import { PromotionDialog } from "./components/promotion-dialog";
import { useLocalGame } from "./use-local-game";
import { BOT_LEVELS, useBotEngine, type BotLevel } from "./use-bot-engine";

type GameMode = "local" | "bot";
type BotColorChoice = "w" | "b" | "random";

function colorName(color: "w" | "b"): string {
  return color === "w" ? "Bianco" : "Nero";
}

function oppositeColor(color: Color): Color {
  return color === "w" ? "b" : "w";
}

function randomColor(): Color {
  return Math.random() < 0.5 ? "w" : "b";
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

export function GameScreen({ mode }: { mode: GameMode }) {
  const [isFlipped, setIsFlipped] = useState(false);
  const [botColorChoice, setBotColorChoice] = useState<BotColorChoice>("w");
  const [playerColor, setPlayerColor] = useState<Color>("w");
  const [botLevel, setBotLevel] = useState<BotLevel>(3);
  const [isStarted, setIsStarted] = useState(mode === "local");
  const [hasResigned, setHasResigned] = useState(false);
  const [isResignDialogOpen, setIsResignDialogOpen] = useState(false);
  const setHasActiveGame = useActiveGameStatus();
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
    moveSequence,
    outcome,
    promotionRequest,
    selectSquare,
    selectedSquare,
    resetGame,
    undoMove,
    undoBotMove,
    appendMove,
  } = useLocalGame();
  const lastMove = history.at(-1);
  const botColor = mode === "bot" && isStarted ? oppositeColor(playerColor) : undefined;
  const isGameOver = outcome.type !== "active" || hasResigned;
  const applyBotMove = useCallback((move: ChessMoveRecord) => {
    appendMove(move);
  }, [appendMove]);
  const { engineStatus, isThinking } = useBotEngine({
    enabled: mode === "bot" && isStarted,
    botColor: botColor ?? "b",
    level: botLevel,
    moves: moveSequence,
    turn: game.turn(),
    isGameOver,
    onMove: applyBotMove,
  });
  const interactionLocked = mode === "bot"
    && (!isStarted || isThinking || game.turn() === botColor);
  const playerName = (color: Color) =>
    color === playerColor && mode === "bot"
      ? "Tu"
      : mode === "bot"
        ? "Stockfish"
        : `Giocatore ${color === "w" ? "1" : "2"}`;

  function startBotGame() {
    const nextPlayerColor = botColorChoice === "random"
      ? randomColor()
      : botColorChoice;
    setPlayerColor(nextPlayerColor);
    setIsFlipped(nextPlayerColor === "b");
    setHasResigned(false);
    setIsStarted(true);
    resetGame();
  }

  function startNewGame() {
    resetGame();
    setHasResigned(false);
    if (mode === "bot") {
      setIsStarted(false);
    }
  }

  function undoCurrentMove() {
    if (mode === "bot") {
      undoBotMove(playerColor);
      return;
    }
    undoMove();
  }

  function resign() {
    setHasResigned(true);
    setIsResignDialogOpen(false);
  }

  function handleSquareClick(square: string) {
    selectSquare(square);
  }

  function handleDropPiece(from: string, to: string): boolean {
    return dropPiece(from, to);
  }

  function handleDragPiece(square: string) {
    dragPiece(square);
  }

  const statusLabel = !isStarted
    ? "Pronto per giocare"
    : hasResigned
    ? "Partita abbandonata"
    : isThinking
      ? "Il bot sta pensando"
      : engineStatus === "error"
        ? "Motore non disponibile"
        : isGameOver
          ? "Partita terminata"
          : "Partita in corso";

  useEffect(() => {
    setHasActiveGame(history.length > 0 && !isGameOver);
  }, [history.length, isGameOver, setHasActiveGame]);

  return (
    <main className="game-workspace">
        <header className="app-header">
          <div className="brand-lockup">
            <p className="brand-name">Chess Studio</p>
            <span className="brand-mode">
              {mode === "bot" ? "Contro Stockfish" : "Partita locale"}
            </span>
          </div>
          <div className="header-status" aria-live="polite">
            <span />
            {isThinking ? "Il bot sta pensando" : statusLabel}
          </div>
        </header>

        <div className="game-layout">
          <section className="board-column" aria-label="Partita">
            <PlayerStrip
              color="b"
              isActive={outcome.type === "active" && outcome.turn === "b"}
              isWinner={outcome.type === "checkmate" && outcome.winner === "b"}
              isGameOver={isGameOver}
              name={playerName("b")}
              isThinking={isThinking && botColor === "b"}
            />

            <div className="board-frame" role="group" aria-label="Scacchiera">
              <GameBoard
                checkedKing={checkedKing}
                flipped={isFlipped}
                fen={game.fen()}
                isGameOver={isGameOver}
                interactionLocked={interactionLocked}
                legalMoves={legalMoves}
                lastMove={lastMove}
                onDropPiece={handleDropPiece}
                onDragPiece={handleDragPiece}
                onDragCancel={clearSelection}
                onSquareClick={handleSquareClick}
                selectedSquare={selectedSquare}
                turn={game.turn()}
              />
            </div>

            <PlayerStrip
              color="w"
              isActive={outcome.type === "active" && outcome.turn === "w"}
              isWinner={outcome.type === "checkmate" && outcome.winner === "w"}
              isGameOver={isGameOver}
              name={playerName("w")}
              isThinking={isThinking && botColor === "w"}
            />
          </section>

          <aside className="game-sidebar">
            {mode === "bot" && !isStarted ? (
              <section
                id="new-game-panel"
                role="tabpanel"
                className="side-panel setup-panel"
                aria-label="Nuova partita"
              >
                <div className="panel-heading">
                  <p className="eyebrow">IMPOSTAZIONI</p>
                  <h2>Nuova partita</h2>
                  <p>Imposta la partita contro il bot.</p>
                </div>

                <fieldset className="setup-group">
                  <legend>Il tuo colore</legend>
                  <div className="compact-picker">
                    {([
                      ["w", "Bianco"],
                      ["b", "Nero"],
                      ["random", "Casuale"],
                    ] as const).map(([value, label]) => (
                      <button
                        type="button"
                        key={value}
                        className={
                          botColorChoice === value
                            ? "compact-option compact-option--active"
                            : "compact-option"
                        }
                        aria-pressed={botColorChoice === value}
                        onClick={() => setBotColorChoice(value)}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </fieldset>

                <label className="setup-group setup-level">
                  <span>Livello</span>
                  <select
                    value={botLevel}
                    onChange={(event) => setBotLevel(Number(event.target.value) as BotLevel)}
                  >
                    {Object.entries(BOT_LEVELS).map(([value, config]) => (
                      <option key={value} value={value}>
                        {value}. {config.label} — {config.description}
                      </option>
                    ))}
                  </select>
                </label>

                <Button className="play-button" onClick={startBotGame}>
                  <Play aria-hidden="true" />
                  Gioca
                </Button>
              </section>
            ) : (
              <section
                id="game-panel"
                role="tabpanel"
                className="side-panel game-panel"
                aria-label="Partita"
              >
                <div className="panel-heading">
                  <p className="eyebrow">STATO DELLA PARTITA</p>
                  <h2>{statusLabel}</h2>
                </div>

                <div className="outcome-banner" role="status" aria-live="polite">
                  <span className={`outcome-icon${isGameOver ? " outcome-icon--finished" : ""}`}>
                    {outcome.type === "checkmate" ? (
                      <Crown aria-hidden="true" />
                    ) : outcome.type === "active" && outcome.inCheck ? (
                      <Check aria-hidden="true" />
                    ) : (
                      <ArrowLeftRight aria-hidden="true" />
                    )}
                  </span>
                  <span>{hasResigned ? "Hai abbandonato la partita" : outcomeLabel(outcome)}</span>
                </div>

                <MoveList history={history} />

                {isGameOver ? (
                  <div className="result-panel">
                    <p>Esito</p>
                    <strong>{hasResigned ? "Hai abbandonato la partita" : outcomeLabel(outcome)}</strong>
                    <Button className="play-button" onClick={startNewGame}>
                      <Plus aria-hidden="true" />
                      Nuova partita
                    </Button>
                  </div>
                ) : (
                  <div className="game-actions">
                    <Button className="new-game-button" onClick={startNewGame}>
                      <Plus aria-hidden="true" />
                      Nuova partita
                    </Button>
                    <div className="secondary-actions">
                      <Button
                        variant="outline"
                        className="action-button"
                        onClick={undoCurrentMove}
                        disabled={history.length === 0}
                      >
                        <Undo2 aria-hidden="true" />
                        Annulla
                      </Button>
                      <Button
                        variant="outline"
                        className="action-button"
                        onClick={() => setIsFlipped((flipped) => !flipped)}
                        aria-pressed={isFlipped}
                      >
                        <RotateCcw aria-hidden="true" />
                        Ruota
                      </Button>
                      <Button
                        variant="outline"
                        className="action-button resign-button"
                        onClick={() => setIsResignDialogOpen(true)}
                      >
                        <Flag aria-hidden="true" />
                        Abbandona
                      </Button>
                    </div>
                  </div>
                )}
              </section>
            )}
          </aside>
        </div>
      <PromotionDialog
        request={promotionRequest}
        onChoose={choosePromotion}
        onClose={cancelPromotion}
      />

      <Dialog open={isResignDialogOpen} onOpenChange={setIsResignDialogOpen}>
        <DialogContent className="resign-dialog">
          <DialogHeader>
            <DialogTitle>Abbandonare la partita?</DialogTitle>
            <DialogDescription>
              La partita corrente verrà terminata. Potrai iniziarne subito una nuova.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsResignDialogOpen(false)}>
              Continua
            </Button>
            <Button variant="destructive" onClick={resign}>
              Abbandona
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </main>
  );
}
