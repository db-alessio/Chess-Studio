"use client";

import {
  ArrowLeftRight,
  BarChart3,
  Bot,
  BookOpen,
  Check,
  Crown,
  Flag,
  History,
  Play,
  Plus,
  RotateCcw,
  Undo2,
  Users,
} from "lucide-react";
import { useCallback, useState } from "react";
import { Button } from "@/components/ui/button";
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
type SidePanel = "new" | "game";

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

export function GameScreen() {
  const [isFlipped, setIsFlipped] = useState(false);
  const [mode, setMode] = useState<GameMode>("local");
  const [botColorChoice, setBotColorChoice] = useState<BotColorChoice>("w");
  const [playerColor, setPlayerColor] = useState<Color>("w");
  const [botLevel, setBotLevel] = useState<BotLevel>(3);
  const [draftMode, setDraftMode] = useState<GameMode>("local");
  const [draftBotColorChoice, setDraftBotColorChoice] = useState<BotColorChoice>("w");
  const [draftBotLevel, setDraftBotLevel] = useState<BotLevel>(3);
  const [activePanel, setActivePanel] = useState<SidePanel>("new");
  const [hasResigned, setHasResigned] = useState(false);
  const [isResignDialogOpen, setIsResignDialogOpen] = useState(false);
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
  const botColor = mode === "bot" ? oppositeColor(playerColor) : undefined;
  const isGameOver = outcome.type !== "active" || hasResigned;
  const applyBotMove = useCallback((move: ChessMoveRecord) => {
    setActivePanel("game");
    appendMove(move);
  }, [appendMove]);
  const { engineStatus, isThinking } = useBotEngine({
    enabled: mode === "bot",
    botColor: botColor ?? "b",
    level: botLevel,
    moves: moveSequence,
    turn: game.turn(),
    isGameOver,
    onMove: applyBotMove,
  });
  const interactionLocked = mode === "bot" && (isThinking || game.turn() === botColor);
  const playerName = (color: Color) =>
    color === playerColor && mode === "bot"
      ? "Tu"
      : mode === "bot"
        ? "Stockfish"
        : `Giocatore ${color === "w" ? "1" : "2"}`;

  function startBotGame(choice = botColorChoice, level = botLevel) {
    const nextPlayerColor = choice === "random" ? randomColor() : choice;
    setMode("bot");
    setBotColorChoice(choice);
    setBotLevel(level);
    setPlayerColor(nextPlayerColor);
    setIsFlipped(nextPlayerColor === "b");
    setHasResigned(false);
    setActivePanel("game");
    resetGame();
  }

  function startLocalGame() {
    setMode("local");
    setPlayerColor("w");
    setIsFlipped(false);
    setHasResigned(false);
    setActivePanel("game");
    resetGame();
  }

  function startFromSetup() {
    if (draftMode === "bot") {
      startBotGame(draftBotColorChoice, draftBotLevel);
      return;
    }
    startLocalGame();
  }

  function startNewGame() {
    resetGame();
    setHasResigned(false);
    setActivePanel("new");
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
    setActivePanel("game");
    setIsResignDialogOpen(false);
  }

  function handleSquareClick(square: string) {
    setActivePanel("game");
    selectSquare(square);
  }

  function handleDropPiece(from: string, to: string): boolean {
    setActivePanel("game");
    return dropPiece(from, to);
  }

  function handleDragPiece(square: string) {
    setActivePanel("game");
    dragPiece(square);
  }

  const statusLabel = hasResigned
    ? "Partita abbandonata"
    : isThinking
      ? "Il bot sta pensando"
      : engineStatus === "error"
        ? "Motore non disponibile"
        : isGameOver
          ? "Partita terminata"
          : "Partita in corso";

  return (
    <main className="app-shell">
      <aside className="side-nav" aria-label="Navigazione principale">
        <div className="nav-brand" aria-label="Chess Studio">
          <Crown aria-hidden="true" />
        </div>
        <nav className="nav-list">
          <button className="nav-item nav-item--active" type="button" aria-current="page">
            <Play aria-hidden="true" />
            <span>Gioca</span>
          </button>
          <button className="nav-item" type="button" disabled title="In arrivo">
            <BarChart3 aria-hidden="true" />
            <span>Analisi</span>
          </button>
          <button className="nav-item" type="button" disabled title="In arrivo">
            <BookOpen aria-hidden="true" />
            <span>Teoria</span>
          </button>
          <button className="nav-item" type="button" disabled title="In arrivo">
            <History aria-hidden="true" />
            <span>Storico</span>
          </button>
        </nav>
      </aside>

      <div className="game-workspace">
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
            <div className="panel-tabs" role="tablist" aria-label="Opzioni partita">
              <button
                type="button"
                role="tab"
                aria-selected={activePanel === "new"}
                aria-controls="new-game-panel"
                className={activePanel === "new" ? "panel-tab panel-tab--active" : "panel-tab"}
                onClick={() => setActivePanel("new")}
              >
                Nuova partita
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activePanel === "game"}
                aria-controls="game-panel"
                className={activePanel === "game" ? "panel-tab panel-tab--active" : "panel-tab"}
                onClick={() => setActivePanel("game")}
              >
                Partita
              </button>
            </div>

            {activePanel === "new" ? (
              <section
                id="new-game-panel"
                role="tabpanel"
                className="side-panel setup-panel"
                aria-label="Nuova partita"
              >
                <div className="panel-heading">
                  <p className="eyebrow">IMPOSTAZIONI</p>
                  <h2>Nuova partita</h2>
                  <p>Scegli come vuoi giocare.</p>
                </div>

                <fieldset className="setup-group">
                  <legend>Modalità</legend>
                  <div className="mode-picker">
                    <button
                      type="button"
                      className={draftMode === "local" ? "mode-option mode-option--active" : "mode-option"}
                      aria-pressed={draftMode === "local"}
                      onClick={() => setDraftMode("local")}
                    >
                      <Users aria-hidden="true" />
                      2 giocatori
                    </button>
                    <button
                      type="button"
                      className={draftMode === "bot" ? "mode-option mode-option--active" : "mode-option"}
                      aria-pressed={draftMode === "bot"}
                      onClick={() => setDraftMode("bot")}
                    >
                      <Bot aria-hidden="true" />
                      Contro il bot
                    </button>
                  </div>
                </fieldset>

                {draftMode === "bot" && (
                  <>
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
                              draftBotColorChoice === value
                                ? "compact-option compact-option--active"
                                : "compact-option"
                            }
                            aria-pressed={draftBotColorChoice === value}
                            onClick={() => setDraftBotColorChoice(value)}
                          >
                            {label}
                          </button>
                        ))}
                      </div>
                    </fieldset>

                    <label className="setup-group setup-level">
                      <span>Livello</span>
                      <select
                        value={draftBotLevel}
                        onChange={(event) => setDraftBotLevel(Number(event.target.value) as BotLevel)}
                      >
                        {Object.entries(BOT_LEVELS).map(([value, config]) => (
                          <option key={value} value={value}>
                            {value}. {config.label} — {config.description}
                          </option>
                        ))}
                      </select>
                    </label>
                  </>
                )}

                <Button className="play-button" onClick={startFromSetup}>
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
