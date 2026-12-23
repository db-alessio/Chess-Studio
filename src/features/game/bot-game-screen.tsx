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
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { Arrow } from "react-chessboard";
import { useRouter } from "next/navigation";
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
import { calculateMaterial, getGameOutcome } from "@/lib/chess";
import { getOpening, type ChessMoveRecord, type Color } from "@/lib/chess";
import {
  GuardBanner,
  InstructorPanel,
  InstructorAvatar,
  getGuardState,
  getPersonaForElo,
  chooseRepertoireOpening,
  plyKey,
  useInstructor,
  type GuardLevel,
} from "@/features/instructor";
import { deriveThreatArrow } from "@/lib/review";
import { GameBoard } from "./components/game-board";
import { MoveList } from "./components/move-list";
import { PlayerStrip } from "./components/player-strip";
import { PromotionDialog } from "./components/promotion-dialog";
import { useLocalGame } from "./use-local-game";
import { BOT_LEVELS, useBotEngine } from "./use-bot-engine";
import { strengthForElo, strengthForLevel, type BotLevel } from "./bot-strength";
import { buildPgn, saveGameForAnalysis } from "@/features/analysis";
import { useSaveFinishedGame } from "@/features/history";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { applyMove, startClock, pause, resume, hasMatingMaterial, createClockSnapshot, restoreClockSnapshot, type ClockState, type ClockSnapshot, type TimeControl, TIME_CONTROLS } from "@/lib/clock";
import { TimeControlPicker } from "./components/time-control-picker";
import { useSettings } from "@/features/settings";
import { EvalBar, getWhitePerspectiveScore, type EvalScore } from "@/components/ui/eval-bar";

type GameMode = "bot" | "instructor";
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
  const router = useRouter();
  const settings = useSettings();
  const [clientGameId, setClientGameId] = useState(() => crypto.randomUUID());
  const [isFlipped, setIsFlipped] = useState(false);
  const [botColorChoice, setBotColorChoice] = useState<BotColorChoice>("w");
  const [playerColor, setPlayerColor] = useState<Color>("w");
  const [botLevel, setBotLevel] = useState<BotLevel>(settings.botLevel);
  const [isStarted, setIsStarted] = useState(false);
  const [hasResigned, setHasResigned] = useState(false);
  const [isResignDialogOpen, setIsResignDialogOpen] = useState(false);
  const [instructorElo, setInstructorElo] = useState(settings.instructorElo);
  const [showEvaluation, setShowEvaluation] = useState(() => {
    if (typeof window === "undefined") return true;
    try {
      return localStorage.getItem("chess-studio-show-evaluation") !== "false";
    } catch {
      return true;
    }
  });
  const [guardLevel, setGuardLevel] = useState<GuardLevel>(settings.guardLevel);
  const [openingId, setOpeningId] = useState("");
  const [repertoireOpening, setRepertoireOpening] = useState<ReturnType<typeof getOpening>>(null);
  const [timeControlId, setTimeControlId] = useState(() => {
    if (mode === "instructor") return "unlimited";
    if (typeof window === "undefined") return "10+0";
    try {
      return localStorage.getItem("chess-studio-time-control") ?? "10+0";
    } catch {
      return "10+0";
    }
  });
  const [timeControl, setTimeControl] = useState<TimeControl | null>(null);
  const [clock, setClock] = useState<ClockState | null>(null);
  const [clockSnapshots, setClockSnapshots] = useState<ClockSnapshot[]>([]);
  const [timedOutColor, setTimedOutColor] = useState<Color | null>(null);
  const previousHistoryLength = useRef(0);
  const [acknowledged, setAcknowledged] = useState<ReadonlySet<string>>(() => new Set());
  const [threatVisible, setThreatVisible] = useState(false);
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
    undoBotMove,
    appendMove,
  } = useLocalGame();
  const lastMove = history.at(-1);
  const material = useMemo(() => calculateMaterial(history), [history]);
  const botColor = isStarted ? oppositeColor(playerColor) : undefined;
  const timeFlagged = timedOutColor;
  const timeDraw = timeFlagged ? !hasMatingMaterial(game, oppositeColor(timeFlagged)) : false;
  const isGameOver = outcome.type !== "active" || hasResigned || timeFlagged !== null;
  const instructorGameOutcome: "win" | "loss" | "draw" | null =
    mode !== "instructor" || !isGameOver
      ? null
      : outcome.type === "draw" || timeDraw
        ? "draw"
        : hasResigned || (outcome.type === "checkmate" && outcome.winner !== playerColor) || timeFlagged === playerColor
          ? "loss"
          : outcome.type === "checkmate" && outcome.winner === playerColor
            ? "win"
            : null;
  const applyBotMove = useCallback((move: ChessMoveRecord) => {
    appendMove(move);
  }, [appendMove]);
  const persona = getPersonaForElo(instructorElo);
  const opening = mode === "instructor"
    ? repertoireOpening ?? getOpening(openingId)
    : getOpening(openingId);
  const strength = useMemo(
    () => mode === "instructor"
      ? strengthForElo(instructorElo)
      : strengthForLevel(botLevel),
    [botLevel, instructorElo, mode],
  );
  const instructor = useInstructor({
    moves: history,
    enabled: mode === "instructor",
    paused: mode === "instructor" && isStarted && game.turn() === botColor,
    elo: instructorElo,
    repertoire: opening,
  });
  const evaluation = useMemo<EvalScore | null>(() => {
    let latest: EvalScore | null = null;
    for (let index = history.length - 1; index >= 0; index -= 1) {
      const move = history[index];
      if (!move) continue;
      const analysis = instructor.analyses[plyKey(index, move)];
      if (!analysis) continue;
      if (analysis.terminal === "draw") {
        latest = { kind: "draw" };
        break;
      }
      if (analysis.terminal === "checkmate") {
        latest = { kind: "mate", value: move.color === "w" ? 1 : -1 };
        break;
      }
      const line = analysis.after[0] ?? analysis.before[0];
      if (line) {
        latest = getWhitePerspectiveScore(
          line,
          analysis.after[0] ? (move.color === "w" ? "b" : "w") : move.color,
        );
        break;
      }
    }
    return latest;
  }, [history, instructor.analyses]);

  useEffect(() => {
    if (!isStarted || !timeControl || timeControl.initialMs === null) return;
    if (history.length === previousHistoryLength.current) return;
    const now = performance.now();
    if (history.length === 1 && clock === null) {
      const next = applyMove(startClock(timeControl.initialMs, timeControl.incrementMs, now), now);
      // eslint-disable-next-line react-hooks/set-state-in-effect -- initialize and apply the first move atomically
      setClock(next);
      setClockSnapshots([{ ply: 1, state: { ...next, remaining: { ...next.remaining } } }]);
    } else if (clock) {
      setClock((state) => {
        if (!state) return state;
        const next = applyMove(state, now);
        setClockSnapshots((snapshots) => [
          ...snapshots.slice(0, history.length - 1),
          createClockSnapshot(history.length, next),
        ]);
        return next;
      });
    }
    previousHistoryLength.current = history.length;
  }, [history.length, isStarted, timeControl, clock]);

  let lastHumanMoveIndex = -1;
  for (let index = history.length - 1; index >= 0; index -= 1) {
    if (history[index]?.color === playerColor) {
      lastHumanMoveIndex = index;
      break;
    }
  }
  const lastHumanMove = lastHumanMoveIndex >= 0 ? history[lastHumanMoveIndex] : undefined;
  const lastHumanKey = lastHumanMove ? plyKey(lastHumanMoveIndex, lastHumanMove) : null;
  const lastHumanReview = mode === "instructor"
    ? instructor.reviews[lastHumanMoveIndex] ?? null
    : null;
  const threatArrow = useMemo<Arrow[]>(() => {
    if (
      mode !== "instructor"
      || !threatVisible
      || !lastHumanMove
      || history.at(-1) !== lastHumanMove
      || !lastHumanReview
      || !lastHumanKey
    ) return [];
    const analysis = instructor.analyses[lastHumanKey] ?? null;
    const threat = deriveThreatArrow(analysis, lastHumanReview.rank, lastHumanReview.loss);
    return threat
      ? [{ startSquare: threat.startSquare, endSquare: threat.endSquare, color: "var(--board-threat)" }]
      : [];
  }, [history, instructor.analyses, lastHumanKey, lastHumanMove, lastHumanReview, mode, threatVisible]);
  let lastBotMoveIndex = -1;
  for (let index = history.length - 1; index >= 0; index -= 1) {
    if (history[index]?.color === botColor) {
      lastBotMoveIndex = index;
      break;
    }
  }
  const lastBotReview = mode === "instructor"
    ? instructor.reviews[lastBotMoveIndex] ?? null
    : null;
  const guard = getGuardState({
    enabled: mode === "instructor",
    level: guardLevel,
    engineError: instructor.error !== null,
    moveCount: lastHumanMoveIndex >= 0 ? lastHumanMoveIndex + 1 : 0,
    lastKey: lastHumanKey,
    lastReview: lastHumanReview,
    acknowledged,
  });
  useEffect(() => {
    if (!clock) return;
    const now = performance.now();
    // eslint-disable-next-line react-hooks/set-state-in-effect -- synchronize pause/resume with the guard state
    setClock((state) => state
      ? guard.status === "idle" ? resume(state, now) : pause(state, now)
      : state);
  }, [guard.status, clock]);
  const { engineStatus, isThinking } = useBotEngine({
    enabled: isStarted,
    paused: guard.status !== "idle",
    botColor: botColor ?? "b",
    strength,
    moves: moveSequence,
    turn: game.turn(),
    isGameOver,
    onMove: applyBotMove,
    opening: mode === "instructor" ? opening : null,
  });
  const interactionLocked =
    !isStarted || isThinking || game.turn() === botColor || guard.status !== "idle";
  const playerName = (color: Color) =>
    color === playerColor
      ? "Tu"
      : mode === "instructor"
        ? persona.name
        : "Stockfish";

  function startBotGame() {
    const control = mode === "instructor"
      ? null
      : TIME_CONTROLS.find((item) => item.id === timeControlId) ?? TIME_CONTROLS.find((item) => item.id === "10+0")!;
    setTimeControl(control);
    if (control) {
      try {
        localStorage.setItem("chess-studio-time-control", control.id);
      } catch {
        // localStorage may be unavailable in privacy modes.
      }
    }
    setClock(null);
    setClockSnapshots([]);
    previousHistoryLength.current = 0;
    const nextPlayerColor = botColorChoice === "random"
      ? randomColor()
      : botColorChoice;
    setPlayerColor(nextPlayerColor);
    setIsFlipped(nextPlayerColor === "b");
    setHasResigned(false);
    setAcknowledged(new Set());
    if (mode === "instructor") {
      setRepertoireOpening(
        chooseRepertoireOpening(
          persona,
          oppositeColor(nextPlayerColor),
          openingId,
        ),
      );
    }
    setIsStarted(true);
    resetGame();
    setClientGameId(crypto.randomUUID());
  }

  function startNewGame() {
    resetGame();
    setRepertoireOpening(null);
    setClock(null);
    setClockSnapshots([]);
    setTimeControl(null);
    previousHistoryLength.current = 0;
    setHasResigned(false);
    setAcknowledged(new Set());
    setIsStarted(false);
    setClientGameId(crypto.randomUUID());
  }

  function changeShowEvaluation(show: boolean) {
    setShowEvaluation(show);
    try {
      localStorage.setItem("chess-studio-show-evaluation", String(show));
    } catch {
      // localStorage may be unavailable in privacy modes.
    }
  }

  function analyzeFinishedGame() {
    if (history.length === 0 || !isGameOver) return;
    const result = timeFlagged
      ? timeDraw
        ? "1/2-1/2" as const
        : timeFlagged === "w" ? "0-1" as const : "1-0" as const
      : hasResigned
      ? playerColor === "w" ? "0-1" as const : "1-0" as const
      : outcome.type === "draw"
        ? "1/2-1/2" as const
        : outcome.type === "checkmate"
          ? outcome.winner === "w" ? "1-0" as const : "0-1" as const
          : "*" as const;
    const pgn = buildPgn({
      moves: history.map((move) => ({
        from: move.from,
        to: move.to,
        ...(move.promotion === "q" || move.promotion === "r" || move.promotion === "b" || move.promotion === "n"
          ? { promotion: move.promotion }
          : {}),
      })),
      white: playerName("w"),
      black: playerName("b"),
      result,
      timeControl: timeControl?.initialMs && timeControl.initialMs !== null
        ? `${timeControl.initialMs / 1000}+${timeControl.incrementMs / 1000}`
        : undefined,
      termination: timeFlagged ? "Time forfeit" : undefined,
    });
    saveGameForAnalysis({
      pgn,
      whiteName: playerName("w"),
      blackName: playerName("b"),
      client_game_id: clientGameId,
    });
    router.push("/analisi");
  }

  function undoCurrentMove() {
    if (timeFlagged) return;
    setThreatVisible(false);
    const targetLength = lastMove?.color === botColor
      ? Math.max(0, history.length - 2)
      : Math.max(0, history.length - 1);
    undoBotMove(playerColor);
    if (timeControl?.initialMs) {
      const snapshot = clockSnapshots[targetLength - 1] ?? null;
      if (snapshot) {
        setClock(restoreClockSnapshot(snapshot, performance.now()));
        setClockSnapshots((snapshots) => snapshots.slice(0, targetLength));
      } else {
        setClock(null);
        setClockSnapshots([]);
      }
      previousHistoryLength.current = targetLength;
    }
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
    setThreatVisible(false);
    selectSquare(square);
  }

  function handleDropPiece(from: string, to: string): boolean {
    const moved = dropPiece(from, to);
    if (moved && mode === "instructor") setThreatVisible(true);
    return moved;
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
    : timeFlagged
      ? timeDraw
        ? "draw"
        : timeFlagged === playerColor ? "loss" : "win"
    : outcome.type === "draw"
      ? "draw"
      : outcome.type === "checkmate"
        ? outcome.winner !== playerColor
          ? "loss"
          : "win"
        : undefined;

  const finishedSaveInput = isSupabaseConfigured() && history.length > 0 && isGameOver
    ? {
        clientGameId,
        mode: mode === "instructor" ? "instructor" as const : "bot" as const,
        pgn: buildPgn({
          moves: history.map((move) => ({
            from: move.from,
            to: move.to,
            ...(move.promotion === "q" || move.promotion === "r" || move.promotion === "b" || move.promotion === "n"
              ? { promotion: move.promotion }
              : {}),
          })),
          white: playerName("w"),
          black: playerName("b"),
          result: timeFlagged
            ? timeDraw
              ? "1/2-1/2" as const
              : timeFlagged === "w" ? "0-1" as const : "1-0" as const
            : hasResigned
            ? playerColor === "w" ? "0-1" as const : "1-0" as const
            : outcome.type === "draw"
              ? "1/2-1/2" as const
              : outcome.type === "checkmate"
                ? outcome.winner === "w" ? "1-0" as const : "0-1" as const
                : "1/2-1/2" as const,
          timeControl: timeControl?.initialMs
            ? `${timeControl.initialMs / 1000}+${timeControl.incrementMs / 1000}`
            : undefined,
          termination: timeFlagged ? "Time forfeit" : undefined,
        }),
        whiteName: playerName("w"),
        blackName: playerName("b"),
        userColor: playerColor,
        ...(mode === "bot" ? { botLevel } : {}),
      }
    : null;
  const saveStatus = useSaveFinishedGame(finishedSaveInput, finishedSaveInput !== null);

  useEffect(() => {
    setHasActiveGame(history.length > 0 && !isGameOver);
  }, [history.length, isGameOver, setHasActiveGame]);

  return (
    <main className="game-workspace">
        <header className="app-header">
          <div className="brand-lockup">
            <p className="brand-name">Chess Studio</p>
            <span className="brand-mode">
              {mode === "instructor" ? "Istruttore" : "Contro Stockfish"}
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
              material={material}
              avatar={
                mode === "instructor" && playerColor === "w"
                  ? <InstructorAvatar persona={persona} reactionRank={lastBotReview?.rank} />
                  : undefined
              }
              isThinking={isThinking && botColor === "b"}
              clock={clock ?? undefined}
              clockRunning={clock?.running === true && clock.moving === "b" && isStarted && !isGameOver}
              onClockTimeout={setTimedOutColor}
            />

            {mode === "instructor" && showEvaluation && isStarted ? (
              <div className="instructor-board-with-eval">
                <EvalBar score={evaluation} bottomColor={isFlipped ? "b" : "w"} />
                <div className="board-frame" role="group" aria-label="Scacchiera">
                  <GameBoard
                    checkedKing={checkedKing}
                    flipped={isFlipped}
                    fen={game.fen()}
                    isGameOver={isGameOver}
                    interactionLocked={interactionLocked}
                    legalMoves={legalMoves}
                    lastMove={lastMove}
                    moveBadge={
                      lastHumanMove && lastHumanReview
                        ? { square: lastHumanMove.to, rank: lastHumanReview.rank }
                        : null
                    }
                    onDropPiece={handleDropPiece}
                    onDragPiece={handleDragPiece}
                    onDragCancel={clearSelection}
                    onSquareClick={handleSquareClick}
                    selectedSquare={selectedSquare}
                    turn={game.turn()}
                    arrows={threatArrow}
                  />
                </div>
              </div>
            ) : (
              <div className="board-frame" role="group" aria-label="Scacchiera">
                <GameBoard
                  checkedKing={checkedKing}
                  flipped={isFlipped}
                  fen={game.fen()}
                  isGameOver={isGameOver}
                  interactionLocked={interactionLocked}
                  legalMoves={legalMoves}
                  lastMove={lastMove}
                  moveBadge={
                    lastHumanMove && lastHumanReview
                      ? { square: lastHumanMove.to, rank: lastHumanReview.rank }
                      : null
                  }
                  onDropPiece={handleDropPiece}
                  onDragPiece={handleDragPiece}
                  onDragCancel={clearSelection}
                  onSquareClick={handleSquareClick}
                  selectedSquare={selectedSquare}
                  turn={game.turn()}
                  arrows={threatArrow}
                />
              </div>
            )}

            {mode === "instructor" && isStarted && (
              <GuardBanner
                persona={persona}
                state={guard}
                onRetry={undoCurrentMove}
                onContinue={acknowledgeLastHumanMove}
                onSkip={acknowledgeLastHumanMove}
                onShowBest={() => setThreatVisible(true)}
              />
            )}

            <PlayerStrip
              color="w"
              isActive={outcome.type === "active" && outcome.turn === "w"}
              isWinner={outcome.type === "checkmate" && outcome.winner === "w"}
              isGameOver={isGameOver}
              name={playerName("w")}
              material={material}
              avatar={
                mode === "instructor" && playerColor === "b"
                  ? <InstructorAvatar persona={persona} reactionRank={lastBotReview?.rank} />
                  : undefined
              }
              isThinking={isThinking && botColor === "w"}
              clock={clock ?? undefined}
              clockRunning={clock?.running === true && clock.moving === "w" && isStarted && !isGameOver}
              onClockTimeout={setTimedOutColor}
            />
          </section>

          <aside className="game-sidebar">
            {!isStarted ? (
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
                {mode === "bot" && (
                  <TimeControlPicker
                    value={timeControlId}
                    onChange={(control) => setTimeControlId(control.id)}
                  />
                )}
                {mode === "bot" ? (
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
                ) : (
                  <InstructorPanel
                    elo={instructorElo}
                    onEloChange={setInstructorElo}
                    eloLocked={false}
                    persona={persona}
                    guardLevel={guardLevel}
                    onGuardLevelChange={setGuardLevel}
                    opening={opening}
                    onOpeningChange={setOpeningId}
                    moveCount={0}
                    humanReview={null}
                    botReview={null}
                    reviews={[]}
                    hideBestMove={false}
                    busy={false}
                    error={null}
                    onRetry={instructor.retry}
                    showEvaluation={showEvaluation}
                    onShowEvaluationChange={changeShowEvaluation}
                    gameOutcome={instructorGameOutcome}
                  />
                )}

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
                {mode === "instructor" && (
                  <InstructorPanel
                    elo={instructorElo}
                    onEloChange={setInstructorElo}
                    eloLocked={true}
                    persona={persona}
                    guardLevel={guardLevel}
                    onGuardLevelChange={setGuardLevel}
                    opening={opening}
                    onOpeningChange={setOpeningId}
                    moveCount={lastHumanMoveIndex >= 0 ? lastHumanMoveIndex + 1 : 0}
                    humanReview={lastHumanReview}
                    botReview={lastBotReview}
                    reviews={instructor.reviews}
                    hideBestMove={guard.status === "flagged"}
                    busy={instructor.busy}
                    error={instructor.error}
                    onRetry={instructor.retry}
                    showEvaluation={showEvaluation}
                    onShowEvaluationChange={changeShowEvaluation}
                    gameOutcome={instructorGameOutcome}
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
                  <span>
                    {timeFlagged
                      ? timeDraw
                        ? "Patta per materiale insufficiente dell'avversario"
                        : `Il ${colorName(timeFlagged)} ha esaurito il tempo`
                      : hasResigned
                        ? "Hai abbandonato la partita"
                        : outcomeLabel(outcome)}
                  </span>
                </div>

                <MoveList history={history} reviews={mode === "instructor" ? instructor.reviews : undefined} />

                {isGameOver ? (
                  <div className={`result-panel${outcomeTone ? ` result-panel--${outcomeTone}` : ""}`}>
                    <p>Esito</p>
                    <strong>{hasResigned ? "Hai abbandonato la partita" : outcomeLabel(outcome)}</strong>
                    {isSupabaseConfigured() && (
                      <div className="history-save-status" role="status">
                        {saveStatus.status === "saving" && "Salvataggio nello storico…"}
                        {saveStatus.status === "saved" && <>Partita salvata nello storico — <a href="/storico">Storico</a></>}
                        {saveStatus.status === "error" && (
                          <>Salvataggio non riuscito <button type="button" onClick={saveStatus.retry}>Riprova</button></>
                        )}
                        {saveStatus.status === "signed-out" && <a href="/accedi?next=/storico">Accedi per salvare le tue partite</a>}
                      </div>
                    )}
                    <Button className="play-button" onClick={startNewGame}>
                      <Plus weight="duotone" aria-hidden="true" />
                      Nuova partita
                    </Button>
                    {history.length > 0 && (
                      <Button className="play-button" onClick={analyzeFinishedGame}>
                        Analizza partita
                      </Button>
                    )}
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
