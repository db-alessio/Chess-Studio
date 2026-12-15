"use client";

import {
  ArrowLeftRight,
  Check,
  Crown,
  Flag,
  Plus,
  RotateCcw,
  Undo2,
  Bot,
  Users,
} from "lucide-react";
import { useCallback, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { getGameOutcome } from "@/lib/chess";
import type { ChessMoveRecord, Color } from "@/lib/chess";
import { GameBoard } from "./components/game-board";
import { MoveList } from "./components/move-list";
import { PlayerStrip } from "./components/player-strip";
import { PromotionDialog } from "./components/promotion-dialog";
import { useLocalGame } from "./use-local-game";
import { BOT_LEVELS, useBotEngine, type BotLevel } from "./use-bot-engine";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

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

export function GameScreen() {
  const [isFlipped, setIsFlipped] = useState(false);
  const [mode, setMode] = useState<GameMode>("local");
  const [botColorChoice, setBotColorChoice] = useState<BotColorChoice>("w");
  const [playerColor, setPlayerColor] = useState<Color>("w");
  const [botLevel, setBotLevel] = useState<BotLevel>(3);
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
    color === playerColor && mode === "bot" ? "Tu" : mode === "bot" ? "Stockfish" : `Giocatore ${color === "w" ? "1" : "2"}`;

  function startBotGame(choice = botColorChoice) {
    const nextPlayerColor = choice === "random" ? randomColor() : choice;
    setMode("bot");
    setPlayerColor(nextPlayerColor);
    setIsFlipped(nextPlayerColor === "b");
    setHasResigned(false);
    resetGame();
  }

  function startLocalGame() {
    setMode("local");
    setPlayerColor("w");
    setIsFlipped(false);
    setHasResigned(false);
    resetGame();
  }

  function startNewGame() {
    if (mode === "bot") {
      startBotGame();
      return;
    }
    resetGame();
    setHasResigned(false);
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
          <span>{mode === "bot" ? "CONTRO STOCKFISH" : "PARTITA LOCALE"}</span>
          <span className="local-divider" />
          {mode === "bot" ? <Bot size={14} aria-hidden="true" /> : <Users size={14} aria-hidden="true" />}
          <span>{mode === "bot" ? "1 giocatore" : "2 giocatori"}</span>
        </div>
      </header>

      <div className="game-heading">
        <div>
          <p className="eyebrow">{mode === "bot" ? "SFIDA IL MOTORE" : "ALLO STESSO DISPOSITIVO"}</p>
          <h1>{mode === "bot" ? "La partita è tua." : "La scacchiera è vostra."}</h1>
          <p className="heading-subtitle">
            {mode === "bot"
              ? "Gioca contro Stockfish, senza account né orologio."
              : "Fate una mossa a turno e passate il dispositivo."}
          </p>
        </div>
        <Badge variant="outline" className="game-mode-badge">
          <span className="badge-dot" />
          Nessun orologio
        </Badge>
      </div>

      <section className="game-config" aria-label="Configurazione partita">
        <div className="mode-picker" role="group" aria-label="Modalità">
          <button
            type="button"
            className={mode === "local" ? "mode-option mode-option--active" : "mode-option"}
            aria-pressed={mode === "local"}
            onClick={startLocalGame}
          >
            <Users size={15} aria-hidden="true" />
            2 giocatori
          </button>
          <button
            type="button"
            className={mode === "bot" ? "mode-option mode-option--active" : "mode-option"}
            aria-pressed={mode === "bot"}
            onClick={() => startBotGame()}
          >
            <Bot size={15} aria-hidden="true" />
            Contro il bot
          </button>
        </div>

        {mode === "bot" && (
          <div className="bot-options">
            <fieldset className="bot-option-group">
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
                    className={botColorChoice === value ? "compact-option compact-option--active" : "compact-option"}
                    aria-pressed={botColorChoice === value}
                    onClick={() => {
                      setBotColorChoice(value);
                      startBotGame(value);
                    }}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </fieldset>

            <label className="bot-option-group bot-level-field">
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
          </div>
        )}
      </section>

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
            name={playerName("w")}
            isThinking={isThinking && botColor === "w"}
          />
          <p className="board-hint">
            <span className="hint-dot" />
            {mode === "bot" && isThinking
              ? "Il bot sta valutando la posizione"
              : "Seleziona un pezzo, poi una casa evidenziata"}
          </p>
        </section>

        <aside className="game-sidebar">
          <Card className="game-card">
            <CardHeader className="game-card-header">
              <div>
                <p className="eyebrow">STATO DELLA PARTITA</p>
                <CardTitle className="game-card-title">
                  {statusLabel}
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
                <span>{hasResigned ? "Hai abbandonato la partita" : outcomeLabel(outcome)}</span>
              </div>

              <MoveList history={history} />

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
                    className="action-button rotate-button"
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
                    disabled={isGameOver}
                  >
                    <Flag aria-hidden="true" />
                    Abbandona
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          <div className="privacy-note">
            <span className="privacy-icon" aria-hidden="true">✦</span>
            <p>
              <strong>{mode === "bot" ? "Una sfida locale contro Stockfish." : "Solo voi, la scacchiera e una sfida."}</strong>
              <span>Nessun account. Nessuna partita online. Nessun orologio.</span>
            </p>
          </div>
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
