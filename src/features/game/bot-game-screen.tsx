"use client";

import {
  ArrowCounterClockwise,
  ArrowsLeftRight,
  Check,
  Crown,
  Flag,
  Play,
  Plus,
  ArrowUUpLeft,
} from "@/components/ui/phosphor-icons";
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
import { getOpening, type ChessMoveRecord, type Color } from "@/lib/chess";
import {
  GUARD_DEFAULT,
  GuardBanner,
  INSTRUCTOR_ELO_DEFAULT,
  InstructorPanel,
  getGuardState,
  getPersonaForElo,
  plyKey,
  useInstructor,
  type GuardLevel,
} from "@/features/instructor";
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

export function BotGameScreen({ mode }: { mode: GameMode }) {
  const [isFlipped, setIsFlipped] = useState(false);
  const [botColorChoice, setBotColorChoice] = useState<BotColorChoice>("w");
  const [playerColor, setPlayerColor] = useState<Color>("w");
  const [botLevel, setBotLevel] = useState<BotLevel>(3);
  const [isStarted, setIsStarted] = useState(mode === "local");
  const [hasResigned, setHasResigned] = useState(false);
  const [isResignDialogOpen, setIsResignDialogOpen] = useState(false);
  const [instructorEnabled, setInstructorEnabled] = useState(false);
  const [instructorElo, setInstructorElo] = useState(INSTRUCTOR_ELO_DEFAULT);
  const [guardLevel, setGuardLevel] = useState<GuardLevel>(GUARD_DEFAULT);
  const [openingId, setOpeningId] = useState("");
  const [acknowledged, setAcknowledged] = useState<ReadonlySet<string>>(() => new Set());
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
  const opening = getOpening(openingId);
  const persona = getPersonaForElo(instructorElo);
  const instructor = useInstructor({
    moves: history,
    enabled: mode === "bot" && instructorEnabled,
    elo: instructorElo,
    repertoire: opening,
  });

  let lastHumanMoveIndex = -1;
  for (let index = history.length - 1; index >= 0; index -= 1) {
    if (history[index]?.color === playerColor) {
      lastHumanMoveIndex = index;
      break;
    }
  }
  const lastHumanMove = lastHumanMoveIndex >= 0 ? history[lastHumanMoveIndex] : undefined;
  const lastHumanKey = lastHumanMove ? plyKey(lastHumanMoveIndex, lastHumanMove) : null;
  const lastHumanReview = instructorEnabled
    ? instructor.reviews[lastHumanMoveIndex] ?? null
    : null;
  const guard = getGuardState({
    enabled: mode === "bot" && instructorEnabled,
    level: guardLevel,
    engineError: instructor.error !== null,
    moveCount: lastHumanMoveIndex >= 0 ? lastHumanMoveIndex + 1 : 0,
    lastKey: lastHumanKey,
    lastReview: lastHumanReview,
    acknowledged,
  });
  const { engineStatus, isThinking } = useBotEngine({
    enabled: mode === "bot" && isStarted,
    paused: guard.status !== "idle",
    botColor: botColor ?? "b",
    level: botLevel,
    moves: moveSequence,
    turn: game.turn(),
    isGameOver,
    onMove: applyBotMove,
  });
  const interactionLocked = mode === "bot"
    && (!isStarted || isThinking || game.turn() === botColor || guard.status !== "idle");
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
    setAcknowledged(new Set());
    setIsStarted(true);
    resetGame();
  }

  function startNewGame() {
    resetGame();
    setHasResigned(false);
    setAcknowledged(new Set());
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

  function toggleInstructor(enabled: boolean) {
    setInstructorEnabled(enabled);
    if (enabled) instructor.retry();
  }

  function acknowledgeLastHumanMove() {
    if (lastHumanKey) {
      setAcknowledged((previous) => new Set(previous).add(lastHumanKey));
    }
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
  const outcomeTone = hasResigned
    ? "loss"
    : outcome.type === "draw"
      ? "draw"
      : outcome.type === "checkmate"
        ? mode === "bot" && outcome.winner !== playerColor
          ? "loss"
          : "win"
        : undefined;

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

            {mode === "bot" && isStarted && (
              <GuardBanner
                persona={persona}
                state={guard}
                onRetry={undoCurrentMove}
                onContinue={acknowledgeLastHumanMove}
                onSkip={acknowledgeLastHumanMove}
              />
            )}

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
                  <Play weight="duotone" aria-hidden="true" />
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
                {mode === "bot" && (
                  <InstructorPanel
                    enabled={instructorEnabled}
                    onEnabledChange={toggleInstructor}
                    elo={instructorElo}
                    onEloChange={setInstructorElo}
                    persona={persona}
                    guardLevel={guardLevel}
                    onGuardLevelChange={setGuardLevel}
                    opening={opening}
                    onOpeningChange={setOpeningId}
                    moveCount={lastHumanMoveIndex >= 0 ? lastHumanMoveIndex + 1 : 0}
                    lastReview={lastHumanReview}
                    busy={instructor.busy}
                    error={instructor.error}
                    onRetry={instructor.retry}
                  />
                )}
                <div className="panel-heading">
                  <p className="eyebrow">STATO DELLA PARTITA</p>
                  <h2>{statusLabel}</h2>
                </div>

                <div
                  className={`outcome-banner${outcomeTone ? ` outcome-banner--${outcomeTone}` : ""}`}
                  role="status"
                  aria-live="polite"
                >
                  <span className={`outcome-icon${isGameOver ? " outcome-icon--finished" : ""}`}>
                    {outcome.type === "checkmate" ? (
                      <Crown weight="duotone" aria-hidden="true" />
                    ) : outcome.type === "active" && outcome.inCheck ? (
                      <Check weight="duotone" aria-hidden="true" />
                    ) : (
                      <ArrowsLeftRight weight="duotone" aria-hidden="true" />
                    )}
                  </span>
                  <span>{hasResigned ? "Hai abbandonato la partita" : outcomeLabel(outcome)}</span>
                </div>

                <MoveList history={history} />

                {isGameOver ? (
                  <div className={`result-panel${outcomeTone ? ` result-panel--${outcomeTone}` : ""}`}>
                    <p>Esito</p>
                    <strong>{hasResigned ? "Hai abbandonato la partita" : outcomeLabel(outcome)}</strong>
                    <Button className="play-button" onClick={startNewGame}>
                      <Plus weight="duotone" aria-hidden="true" />
                      Nuova partita
                    </Button>
                  </div>
                ) : (
                  <div className="game-actions">
                    <Button className="new-game-button" onClick={startNewGame}>
                      <Plus weight="duotone" aria-hidden="true" />
                      Nuova partita
                    </Button>
                    <div className="secondary-actions">
                      <Button
                        variant="outline"
                        className="action-button"
                        onClick={undoCurrentMove}
                        disabled={history.length === 0}
                      >
                        <ArrowUUpLeft weight="duotone" aria-hidden="true" />
                        Annulla
                      </Button>
                      <Button
                        variant="outline"
                        className="action-button"
                        onClick={() => setIsFlipped((flipped) => !flipped)}
                        aria-pressed={isFlipped}
                      >
                        <ArrowCounterClockwise weight="duotone" aria-hidden="true" />
                        Ruota
                      </Button>
                      <Button
                        variant="outline"
                        className="action-button resign-button"
                        onClick={() => setIsResignDialogOpen(true)}
                      >
                        <Flag weight="duotone" aria-hidden="true" />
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
