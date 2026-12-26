"use client";

import {
  ArrowCounterClockwise,
  Flag,
  Play,
  Plus,
  ArrowUUpLeft,
  ArrowsLeftRight,
  GearSix,
  Crown,
} from "@/components/ui/phosphor-icons";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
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
import { calculateMaterial, getGameOutcome, OPENINGS } from "@/lib/chess";
import { getOpening, isChessSquare, type ChessMoveRecord, type Color, type Square } from "@/lib/chess";
import {
  GuardBanner,
  InstructorPanel,
  InstructorAvatar,
  getGuardState,
  getPersonaForElo,
  chooseRepertoireOpening,
  GUARD_LEVELS,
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
import { useBotEngine } from "./use-bot-engine";
import { ENGINE_ELO_MAX, ENGINE_ELO_MIN, strengthForElo } from "./bot-strength";
import { CHESS_BOTS, getBotById, type BotEvent } from "./bots";
import { BotAvatar } from "./components/bot-avatar";
import { SpecialBotAvatar } from "./components/special-bot-avatar";
import { EvilAvatar } from "./components/evil-avatar";
import { GrandmasterAvatar } from "./components/grandmaster-avatar";
import { EVIL_COMMENTS, type EvilCommentEvent } from "./evil-comments";
import {
  getSpecialBabboBot,
  getSpecialBotById,
  getFogVisibleSquares,
  isSpecialBabboBotVisible,
  SPECIAL_BOTS,
  type SpecialBot,
} from "./special-bots";
import {
  buildPersonalMoveBook,
  estimateChessStudioElo,
  type EloGame,
  type PersonalMoveBook,
} from "./evil";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { createPremove, executePremove, type Premove } from "./premove";
import {
  GRANDMASTER_BOTS,
  type PlayerMoveBook,
} from "./grandmasters";
import { countryFor, opponentNameAndElo } from "./opponent-info";
import { BOT_RANKS, botRankForElo, type BotRankId } from "./bot-ranks";
import { buildPgn, saveGameForAnalysis } from "@/features/analysis";
import { useSaveFinishedGame } from "@/features/history";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { chooseChessSound, playChessSound, readSoundMuted } from "@/lib/sound";
import { applyMove, startClock, pause, resume, hasMatingMaterial, createClockSnapshot, restoreClockSnapshot, remainingFor, type ClockState, type ClockSnapshot, type TimeControl, TIME_CONTROLS } from "@/lib/clock";
import { TimeControlPicker } from "./components/time-control-picker";
import { useSettings } from "@/features/settings";
import { EvalBar, getWhitePerspectiveScore, type EvalScore } from "@/components/ui/eval-bar";

type GameMode = "bot" | "instructor" | "local";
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
  const [opponentKind, setOpponentKind] = useState<"bot" | "engine">(() => {
    if (typeof window === "undefined") return "bot";
    return localStorage.getItem("chess-studio-opponent-kind") === "engine" ? "engine" : "bot";
  });
  const [selectedBotId, setSelectedBotId] = useState(() => {
    if (typeof window === "undefined") return "pino";
    return localStorage.getItem("chess-studio-selected-bot") ?? "pino";
  });
  type OpponentSection = BotRankId | "campioni" | "speciali" | "motore" | "evil" | null;
  const [openOpponentSection, setOpenOpponentSection] = useState<OpponentSection>(() => {
    if (opponentKind === "engine") return "motore";
    if (selectedBotId.startsWith("special:")) return "speciali";
    if (selectedBotId === "evil") return "speciali";
    if (selectedBotId.startsWith("grandmaster:")) return "campioni";
    const selected = getBotById(selectedBotId);
    return botRankForElo(selected.elo);
  });
  const [engineElo, setEngineElo] = useState<number | "max">(() =>
    typeof window === "undefined"
      ? 1500
      : (localStorage.getItem("chess-studio-engine-elo") === "max"
        ? "max"
        : (() => {
            const stored = localStorage.getItem("chess-studio-engine-elo");
            const candidate = stored !== null ? Number(stored) : settings.engineElo;
            return candidate === "max" ? 1500 : Number(candidate);
          })()),
  );
  const [botComments, setBotComments] = useState(() => {
    if (typeof window === "undefined") return true;
    return localStorage.getItem("chess-studio-bot-comments") !== "false";
  });
  const [botSpeech, setBotSpeech] = useState("");
  const lastBotCommentMove = useRef(0);
  const [evilUserId, setEvilUserId] = useState<string | null>(null);
  const [evilName, setEvilName] = useState("Evil Te");
  const [evilPhoto, setEvilPhoto] = useState<string | null>(null);
  const [evilEstimate, setEvilEstimate] = useState({ elo: 1100, validCount: 0, provisional: true });
  const [evilPersonalBook, setEvilPersonalBook] = useState<PersonalMoveBook | null>(null);
  const evilLoadStartedFor = useRef<string | null>(null);
  const [evilFixedElo, setEvilFixedElo] = useState(1100);
  const [evilUsedBookMove, setEvilUsedBookMove] = useState(false);
  const [babboGiftUsed, setBabboGiftUsed] = useState(false);
  const [premove, setPremove] = useState<Premove | null>(null);
  const [premoveSource, setPremoveSource] = useState<Square | null>(null);
  const [grandmasterBooks, setGrandmasterBooks] = useState<Record<string, PlayerMoveBook | null>>({});
  const loadGrandmasterBook = useCallback(async (id: string) => {
    if (grandmasterBooks[id] !== undefined) return grandmasterBooks[id];
    try {
      const response = await fetch(`/player-books/${id}.json`, { cache: "force-cache" });
      if (!response.ok) throw new Error("missing");
      const book = await response.json() as PlayerMoveBook;
      setGrandmasterBooks((previous) => ({ ...previous, [id]: book }));
      return book;
    } catch {
      setGrandmasterBooks((previous) => ({ ...previous, [id]: null }));
      return null;
    }
  }, [grandmasterBooks]);

  useEffect(() => {
    const supabase = createSupabaseBrowserClient();
    if (!supabase) return;
    void supabase.auth.getUser().then(({ data }) => {
      const user = data.user;
      if (!user) return;
      setEvilUserId(user.id);
      const displayName = user.user_metadata?.display_name;
      setEvilName(typeof displayName === "string" && displayName.trim()
        ? `Evil ${displayName.trim()}`
        : "Evil Te");
      try {
        setEvilPhoto(localStorage.getItem(`chess-studio-profile-photo:${user.id}`));
      } catch {
        setEvilPhoto(null);
      }
    });
  }, []);

  const loadEvilData = useCallback(async () => {
    if (!evilUserId) return evilEstimate.elo;
    if (evilPersonalBook !== null) return evilEstimate.elo;
    if (evilLoadStartedFor.current === evilUserId) return evilEstimate.elo;
    evilLoadStartedFor.current = evilUserId;
    const supabase = createSupabaseBrowserClient();
    if (!supabase) {
      return evilEstimate.elo;
    }
    const { data } = await supabase
      .from("games")
      .select("result,user_color,opponent_elo,pgn,played_at")
      .order("played_at", { ascending: false })
      .limit(200);
    const rows = data ?? [];
    const eloGames: EloGame[] = rows.flatMap((row) => {
      if (
        (row.user_color !== "w" && row.user_color !== "b")
        || row.opponent_elo === null
        || (row.result !== "1-0" && row.result !== "0-1" && row.result !== "1/2-1/2")
      ) return [];
      return [{
        playedAt: row.played_at,
        result: row.result,
        userColor: row.user_color,
        opponentElo: row.opponent_elo,
      }];
    });
    const estimate = estimateChessStudioElo(eloGames);
    let elo = estimate.elo;
    try {
      const saved = localStorage.getItem(`chess-studio-evil-elo:${evilUserId}`);
      if (saved !== null) {
        const manualElo = Number(saved);
        if (Number.isFinite(manualElo)) elo = manualElo;
      }
    } catch {
      // Keep the estimate if localStorage is unavailable.
    }
    elo = Math.max(100, Math.min(3150, Math.round(Number.isFinite(elo) ? elo : 1100)));
    setEvilEstimate({ ...estimate, elo });
    const personalGames = rows.flatMap((row) =>
      typeof row.pgn === "string" && (row.user_color === "w" || row.user_color === "b")
        ? [{ pgn: row.pgn, userColor: row.user_color }]
        : [],
    );
    setEvilPersonalBook(buildPersonalMoveBook(personalGames));
    return elo;
  }, [evilEstimate.elo, evilPersonalBook, evilUserId]);
  useEffect(() => {
    if (opponentKind === "bot" && selectedBotId === "evil") {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- Evil data is loaded only by external selection
      void loadEvilData();
    }
  }, [loadEvilData, opponentKind, selectedBotId]);
  const [isStarted, setIsStarted] = useState(mode === "local");
  const [hasResigned, setHasResigned] = useState(false);
  const [isResignDialogOpen, setIsResignDialogOpen] = useState(false);
  const [isInstructorOptionsOpen, setIsInstructorOptionsOpen] = useState(false);
  const [instructorElo, setInstructorElo] = useState(settings.instructorElo);
  const instructorChoiceMade = useRef(false);
  const guardChoiceMade = useRef(false);
  const [showEvaluation, setShowEvaluation] = useState(() => {
    if (typeof window === "undefined") return true;
    try {
      return localStorage.getItem("chess-studio-show-evaluation") !== "false";
    } catch {
      return true;
    }
  });
  const [guardLevel, setGuardLevel] = useState<GuardLevel>(settings.guardLevel);

  useEffect(() => {
    if (!instructorChoiceMade.current) {
      setInstructorElo(settings.instructorElo);
    }
  }, [settings.instructorElo]);
  useEffect(() => {
    if (!guardChoiceMade.current) {
      setGuardLevel(settings.guardLevel);
    }
  }, [settings.guardLevel]);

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
  const soundHistoryLength = useRef(0);
  const lowTimeSoundPlayed = useRef(false);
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
    rollbackMoves,
    undoMove,
    undoBotMove,
    appendMove,
  } = useLocalGame();
  const lastMove = history.at(-1);
  const selectedBot = getBotById(selectedBotId);
  const specialBotId = selectedBotId.startsWith("special:")
    ? selectedBotId.slice("special:".length)
    : null;
  const specialBot: SpecialBot | null = specialBotId
    ? getSpecialBotById(specialBotId)
    : null;
  const material = useMemo(() => calculateMaterial(history), [history]);
  const previewPlayerColor: Color = isStarted
    ? playerColor
    : botColorChoice === "random"
      ? playerColor
      : botColorChoice;
  const previewIsFlipped = isStarted ? isFlipped : previewPlayerColor === "b";
  const botColor = oppositeColor(previewPlayerColor);
  const evilSelected = opponentKind === "bot" && selectedBotId === "evil";
  const grandmasterId = selectedBotId.startsWith("grandmaster:")
    ? selectedBotId.slice("grandmaster:".length)
    : null;
  const grandmaster = grandmasterId
    ? GRANDMASTER_BOTS.find((bot) => bot.id === grandmasterId) ?? null
    : null;
  useEffect(() => {
    if (
      !isStarted
      || outcome.type !== "active"
      || hasResigned
      || timedOutColor !== null
      || premove === null
      || game.turn() !== playerColor
    ) return;
    const move = executePremove(game, premove);
    if (move) {
      appendMove(move);
      playChessSound("premove");
    }
    // eslint-disable-next-line react-hooks/set-state-in-effect -- consume the premove exactly once
    setPremove(null);
    setPremoveSource(null);
  }, [appendMove, game, hasResigned, isStarted, outcome.type, playerColor, premove, timedOutColor]);
  const selectedOpening = repertoireOpening
    ?? (mode === "bot" && botColor
      ? getOpening(selectedBot.repertoire[botColor][0])
      : openingId ? getOpening(openingId) : null);
  const timeFlagged = timedOutColor;
  const timeDraw = timeFlagged ? !hasMatingMaterial(game, oppositeColor(timeFlagged)) : false;
  const isGameOver = outcome.type !== "active" || hasResigned || timeFlagged !== null;
  useEffect(() => {
    if (isGameOver) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- clear premove when the game ends
      setPremove(null);
      setPremoveSource(null);
    }
    if (readSoundMuted()) {
      soundHistoryLength.current = history.length;
      return;
    }
    if (history.length > soundHistoryLength.current) {
      const move = history.at(-1);
      if (move) playChessSound(chooseChessSound(move, isGameOver));
    }
    soundHistoryLength.current = history.length;
  }, [history, isGameOver]);
  useEffect(() => {
    if (mode !== "bot" || !botComments) return;
    if (grandmaster) {
      if (isGameOver) {
        if (outcome.type === "draw" || timeDraw) {
          // eslint-disable-next-line react-hooks/set-state-in-effect -- update the result bubble for a completed game
          setBotSpeech("Patta. Alla prossima.");
        } else if (hasResigned) {
          setBotSpeech(`Bot ${grandmaster.name} perde.`);
        } else if (outcome.type === "checkmate") {
          setBotSpeech(outcome.winner === botColor
            ? `Bot ${grandmaster.name} vince.`
            : `Bot ${grandmaster.name} perde.`);
        }
        return;
      }
      if (!lastMove || history.length - lastBotCommentMove.current < 3) return;
      if (lastMove.color === botColor) {
        if (lastMove.captured) setBotSpeech(`Bot ${grandmaster.name} cattura un pezzo.`);
        else if (lastMove.san.includes("+") || lastMove.san.includes("#")) setBotSpeech(`Bot ${grandmaster.name} dà scacco.`);
      }
      lastBotCommentMove.current = history.length;
      return;
    }
    if (specialBot) {
      const variants = specialBot.phrases;
      const say = (event: "greeting" | "captureOrCheck" | "captured" | "win" | "loss") => {
        setBotSpeech(variants[event][history.length % variants[event].length]);
        lastBotCommentMove.current = history.length;
      };
      if (isGameOver) {
        if (outcome.type === "draw" || timeDraw) {
          setBotSpeech("Patta. Alla prossima.");
        } else if (outcome.type === "checkmate") {
          say(outcome.winner === botColor ? "win" : "loss");
        }
        return;
      }
      if (!lastMove) return;
      if (specialBot.id === "babbo" && babboGiftUsed) {
        say("captured");
        setBabboGiftUsed(false);
        return;
      }
      if (lastMove.color === botColor) {
        if (lastMove.captured || lastMove.san.includes("+") || lastMove.san.includes("#")) {
          say("captureOrCheck");
        }
      }
      return;
    }
    const pickEvil = (event: EvilCommentEvent) => {
      const variants = EVIL_COMMENTS[event];
      setBotSpeech(variants[history.length % variants.length]);
      lastBotCommentMove.current = history.length;
    };
    if (evilSelected) {
      if (isGameOver) {
        if (outcome.type === "draw" || timeDraw) {
          setBotSpeech("Patta. Alla prossima.");
        } else if (hasResigned) {
          pickEvil("loss");
        } else if (outcome.type === "checkmate") {
          pickEvil(outcome.winner === botColor ? "win" : "loss");
        }
        return;
      }
      if (!lastMove || history.length - lastBotCommentMove.current < 3) return;
      if (lastMove.color === botColor) {
        if (evilUsedBookMove) {
          pickEvil("bookMove");
        } else if (lastMove.captured || lastMove.san.includes("+") || lastMove.san.includes("#")) {
          pickEvil("captureOrCheck");
        }
      } else if (lastMove.captured) {
        pickEvil("captured");
      }
      return;
    }
    const pick = (event: BotEvent) => {
      const variants = selectedBot.phrases[event];
      setBotSpeech(variants[history.length % variants.length]);
      lastBotCommentMove.current = history.length;
    };
    if (isGameOver) {
      if (outcome.type === "draw" || timeDraw) {
        setBotSpeech("Patta. Alla prossima.");
      } else if (hasResigned) {
        pick("loss");
      } else if (outcome.type === "checkmate") {
        pick(outcome.winner === botColor ? "win" : "loss");
      }
      return;
    }
    if (!lastMove || history.length - lastBotCommentMove.current < 3) return;
    if (lastMove.color === botColor) {
      if (lastMove.captured || lastMove.san.includes("+") || lastMove.san.includes("#")) {
        pick("captureOrCheck");
      }
    } else if (lastMove.captured) {
      pick("captured");
    }
  }, [babboGiftUsed, botColor, botComments, evilSelected, evilUsedBookMove, grandmaster, hasResigned, history.length, isGameOver, lastMove, mode, outcome, selectedBot, specialBot, timeDraw]);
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
  const applyBotMove = useCallback((move: ChessMoveRecord, source?: "book" | "engine" | "repertoire" | "gift") => {
    appendMove(move);
    if (source === "gift") setBabboGiftUsed(true);
    if (opponentKind === "bot" && selectedBotId === "evil") {
      setEvilUsedBookMove(source === "book");
    }
  }, [appendMove, opponentKind, selectedBotId]);
  const rollbackBaro = useCallback((count: number) => rollbackMoves(count), [rollbackMoves]);
  const excuseBaro = useCallback(() => {
    const excuses = [
      "Il vento ha spostato la pedina.",
      "Quel pezzo era in vacanza.",
      "La regola speciale era nascosta sotto l'orologio.",
    ];
    setBotSpeech(excuses[Math.floor(Math.random() * excuses.length)]);
  }, []);
  const persona = getPersonaForElo(instructorElo);
  const opening = mode === "instructor"
    ? repertoireOpening ?? getOpening(openingId)
    : getOpening(openingId);
  const strength = useMemo(
    () => mode === "instructor"
      ? strengthForElo(instructorElo)
      : opponentKind === "bot"
        ? evilSelected
          ? strengthForElo(evilFixedElo)
          : grandmaster
            ? strengthForElo(grandmaster.elo)
            : specialBot
              ? strengthForElo(specialBot.elo)
            : strengthForElo(selectedBot.elo)
        : strengthForElo(engineElo),
    [engineElo, evilFixedElo, evilSelected, grandmaster, instructorElo, mode, opponentKind, selectedBot.elo, specialBot],
  );
  const instructor = useInstructor({
    moves: history,
    enabled: mode === "instructor",
    paused: false,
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
      // eslint-disable-next-line react-hooks/set-state-in-effect -- initialize and apply the first clock move atomically
      setClock(next);
      setClockSnapshots([{ ply: 1, state: { ...next, remaining: { ...next.remaining } } }]);
      if (!lowTimeSoundPlayed.current && !readSoundMuted() &&
        (remainingFor(next, "w", now) < 10_000 || remainingFor(next, "b", now) < 10_000)) {
        lowTimeSoundPlayed.current = true;
        playChessSound("lowTime");
      }
    } else if (clock) {
      const next = applyMove(clock, now);
      setClock(next);
      setClockSnapshots((snapshots) => [
        ...snapshots.slice(0, history.length - 1),
        createClockSnapshot(history.length, next),
      ]);
      if (!lowTimeSoundPlayed.current && !readSoundMuted() &&
        (remainingFor(next, "w", now) < 10_000 || remainingFor(next, "b", now) < 10_000)) {
        lowTimeSoundPlayed.current = true;
        playChessSound("lowTime");
      }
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
    if (guard.status !== "idle") {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- clear premove during guard intervention
      setPremove(null);
      setPremoveSource(null);
    }
    if (!clock) return;
    const now = performance.now();
    setClock((state) => state
      ? guard.status === "idle" ? resume(state, now) : pause(state, now)
      : state);
  }, [guard.status, clock]);
  const { isThinking } = useBotEngine({
    enabled: isStarted && mode !== "local",
    paused: guard.status !== "idle",
    botColor: botColor ?? "b",
    strength,
    moves: moveSequence,
    turn: game.turn(),
    isGameOver,
    onMove: applyBotMove,
    onRollback: rollbackBaro,
    onBaroExcuse: excuseBaro,
    opening: mode === "instructor"
      ? opening
      : opponentKind === "bot" && !evilSelected && !grandmaster && !specialBot
        ? selectedOpening
        : null,
    personalBook: mode === "bot"
      ? evilSelected
        ? evilPersonalBook
        : grandmaster
          ? grandmasterBooks[grandmaster.id] ?? null
          : null
      : null,
    grandmasterId: grandmaster?.id,
    specialBotId: specialBot?.id,
  });
  const interactionLocked =
    !isStarted
    || (mode !== "local" && (isThinking || game.turn() === botColor))
    || guard.status !== "idle";
  const previewOpponent = specialBot
    ? { name: specialBot.name, elo: specialBot.elo }
    : opponentNameAndElo({
    opponentKind,
    selectedBotId,
    evilName,
    evilElo: evilFixedElo,
    grandmasterId: grandmaster?.id ?? null,
    engineElo,
    instructorName: persona.name,
    instructorElo,
    mode,
  });
  const opponentCountry = mode === "instructor"
    ? undefined
    : countryFor(opponentKind === "bot" ? selectedBotId : "engine");
  const playerName = (color: Color) =>
    mode === "local"
      ? `Giocatore ${color === "w" ? "1" : "2"}`
      : color === previewPlayerColor
        ? "Tu"
        : mode === "instructor"
          ? persona.name
          : opponentKind === "bot"
            ? evilSelected
              ? evilName
              : grandmaster
                ? `Bot ${grandmaster.name}`
                  : specialBot
                    ? specialBot.name
                    : selectedBot.name
            : engineElo === "max"
              ? "Stockfish (Massima)"
              : `Stockfish (${engineElo})`;

  async function startBotGame() {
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
    soundHistoryLength.current = 0;
    lowTimeSoundPlayed.current = false;
    soundHistoryLength.current = 0;
    lowTimeSoundPlayed.current = false;
    const nextPlayerColor = specialBot?.id === "alien"
      ? "b"
      : botColorChoice === "random"
        ? randomColor()
        : botColorChoice;
    if (opponentKind === "bot" && selectedBotId === "evil") {
      const evilElo = await loadEvilData();
      setEvilFixedElo(evilElo);
    }
    if (opponentKind === "bot" && grandmaster) {
      await loadGrandmasterBook(grandmaster.id);
    }
    setPlayerColor(nextPlayerColor);
    setIsFlipped(nextPlayerColor === "b");
    setHasResigned(false);
    setAcknowledged(new Set());
    setPremove(null);
    setPremoveSource(null);
    setEvilUsedBookMove(false);
    setBabboGiftUsed(false);
    setPremove(null);
    setPremoveSource(null);
    lastBotCommentMove.current = 0;
    if (mode === "bot" && botComments) {
      if (specialBot) {
        setBotSpeech(specialBot.phrases.greeting[0]);
      } else if (grandmaster) {
        setBotSpeech(`Bot ${grandmaster.name} entra in partita.`);
      } else if (selectedBotId === "evil") {
        setBotSpeech(EVIL_COMMENTS.greeting[0]);
      } else {
        const greeting = selectedBot.phrases.greeting;
        setBotSpeech(greeting[0]);
      }
    } else {
      setBotSpeech("");
    }
    if (mode === "instructor") {
      setRepertoireOpening(
        chooseRepertoireOpening(
          persona,
          oppositeColor(nextPlayerColor),
          openingId,
        ),
      );
    } else if (mode === "bot" && opponentKind === "bot" && selectedBotId !== "evil" && !grandmaster && !specialBot) {
      const botColor = oppositeColor(nextPlayerColor);
      setRepertoireOpening(getOpening(selectedBot.repertoire[botColor][0]));
    } else {
      setRepertoireOpening(null);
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
    setBabboGiftUsed(false);
    setIsStarted(mode === "local");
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
      termination: timeFlagged ? "timeout" : hasResigned ? "resignation" : undefined,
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
    setPremove(null);
    setPremoveSource(null);
    setThreatVisible(false);
    if (mode === "local") {
      undoMove();
      return;
    }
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
    if (
      mode !== "local"
      &&
      !fogEnabled
      &&
      isStarted
      && game.turn() !== playerColor
      && isChessSquare(square)
    ) {
      const piece = game.get(square);
      if (!premoveSource) {
        if (piece?.color === playerColor) setPremoveSource(square);
        return;
      }
      if (piece?.color === playerColor) {
        setPremoveSource(square);
        setPremove(null);
        return;
      }
      const next = createPremove(game, premoveSource, square, playerColor);
      setPremove(next);
      setPremoveSource(null);
      return;
    }
    setThreatVisible(false);
    selectSquare(square);
  }

  function handleDropPiece(from: string, to: string): boolean {
    if (
      mode !== "local"
      &&
      !fogEnabled
      &&
      isStarted
      && game.turn() !== playerColor
      && isChessSquare(from)
      && isChessSquare(to)
    ) {
      const next = createPremove(game, from, to, playerColor);
      setPremove(next);
      setPremoveSource(null);
      return next !== null;
    }
    const moved = dropPiece(from, to);
    if (moved && mode === "instructor") setThreatVisible(true);
    return moved;
  }

  function handleDragPiece(square: string) {
    if (
      mode !== "local"
      &&
      !fogEnabled
      &&
      isStarted
      && game.turn() !== playerColor
      && isChessSquare(square)
      && game.get(square)?.color === playerColor
    ) {
      setPremoveSource(square);
      return;
    }
    dragPiece(square);
  }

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
        mode: mode === "instructor"
          ? "instructor" as const
          : mode === "local"
            ? "local" as const
            : "bot" as const,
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
          termination: timeFlagged ? "timeout" : hasResigned ? "resignation" : undefined,
        }),
        whiteName: playerName("w"),
        blackName: playerName("b"),
        userColor: playerColor,
        ...(mode === "bot"
          ? {
              opponentElo: opponentKind === "bot"
                  ? evilSelected
                    ? evilFixedElo
                    : specialBot
                      ? undefined
                    : grandmaster
                      ? grandmaster.elo
                    : selectedBot.elo
                : engineElo === "max"
                  ? undefined
                  : engineElo,
            }
          : mode === "instructor"
            ? { opponentElo: instructorElo }
            : {}),
      }
    : null;
  const saveStatus = useSaveFinishedGame(finishedSaveInput, finishedSaveInput !== null);

  useEffect(() => {
    setHasActiveGame(history.length > 0 && !isGameOver);
  }, [history.length, isGameOver, setHasActiveGame]);

  const topColor: Color = previewIsFlipped ? "w" : "b";
  const bottomColor: Color = oppositeColor(topColor);
  const fogEnabled = specialBot?.id === "fog" && isStarted && !isGameOver;
  const hiddenFogSquares: readonly Square[] = (() => {
    if (!fogEnabled) return [];
    const visible = getFogVisibleSquares(game.fen(), playerColor);
    const hidden: Square[] = [];
    for (const file of ["a", "b", "c", "d", "e", "f", "g", "h"]) {
      for (let rank = 1; rank <= 8; rank += 1) {
        const square = `${file}${rank}` as Square;
        if (!visible.has(square)) hidden.push(square);
      }
    }
    return hidden;
  })();
  const visibleLastMove = fogEnabled && lastMove
    ? hiddenFogSquares.includes(lastMove.from) || hiddenFogSquares.includes(lastMove.to)
      ? undefined
      : lastMove
    : lastMove;

  return (
    <main className="game-workspace">
        <p className="visually-hidden" role="status" aria-live="polite">
          {timeFlagged
            ? `Il ${colorName(timeFlagged)} ha esaurito il tempo`
            : hasResigned && mode !== "local"
              ? "Hai abbandonato la partita"
              : outcomeLabel(outcome)}
        </p>

        <div className="game-layout">
          <section className="board-column" aria-label="Partita">
            <PlayerStrip
              color={topColor}
              isActive={isStarted && outcome.type === "active" && outcome.turn === topColor}
              isWinner={outcome.type === "checkmate" && outcome.winner === topColor}
              isGameOver={isGameOver}
              name={playerName(topColor)}
              elo={topColor === previewPlayerColor ? undefined : previewOpponent.elo}
              countryCode={topColor === previewPlayerColor ? "ITA" : opponentCountry}
              material={fogEnabled ? undefined : material}
              avatar={
                mode === "instructor" && botColor === topColor
                  ? <InstructorAvatar persona={persona} reactionRank={lastBotReview?.rank} />
                  : mode === "bot" && opponentKind === "bot" && botColor === topColor
                    ? evilSelected
                      ? <EvilAvatar photo={evilPhoto} name={evilName.replace(/^Evil\s*/, "")} />
                      : grandmaster
                        ? <GrandmasterAvatar bot={grandmaster} />
                      : specialBot
                        ? <SpecialBotAvatar bot={specialBot} />
                        : <BotAvatar bot={selectedBot} />
                    : undefined
              }
              isThinking={isThinking && botColor === topColor}
              clock={clock ?? undefined}
              clockRunning={clock?.running === true && clock.moving === topColor && isStarted && !isGameOver}
              onClockTimeout={setTimedOutColor}
            />

            {mode === "instructor" && showEvaluation && isStarted ? (
              <div className="instructor-board-with-eval">
                <EvalBar score={evaluation} bottomColor={previewIsFlipped ? "b" : "w"} />
                <div className="board-frame" role="group" aria-label="Scacchiera">
                  <GameBoard
                    checkedKing={checkedKing}
                    flipped={previewIsFlipped}
                    fen={game.fen()}
                    isGameOver={isGameOver}
                    interactionLocked={interactionLocked}
                    legalMoves={legalMoves}
                    lastMove={visibleLastMove}
                    hiddenSquares={hiddenFogSquares}
                    moveBadge={
                      lastHumanMove && lastHumanReview
                        ? { square: lastHumanMove.to, rank: lastHumanReview.rank }
                        : null
                    }
                    onDropPiece={handleDropPiece}
                    onDragPiece={handleDragPiece}
                    onDragCancel={clearSelection}
                    onSquareClick={handleSquareClick}
                    premoveEnabled={!fogEnabled && isStarted && game.turn() !== playerColor}
                    premoveColor={playerColor}
                    premoveSquares={premove ? [premove.from, premove.to] : premoveSource ? [premoveSource] : []}
                    onPremoveCancel={() => {
                      setPremove(null);
                      setPremoveSource(null);
                    }}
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
                  flipped={previewIsFlipped}
                  fen={game.fen()}
                  isGameOver={isGameOver}
                  interactionLocked={interactionLocked}
                  legalMoves={legalMoves}
                  lastMove={visibleLastMove}
                  hiddenSquares={hiddenFogSquares}
                  moveBadge={
                    lastHumanMove && lastHumanReview
                      ? { square: lastHumanMove.to, rank: lastHumanReview.rank }
                      : null
                  }
                  onDropPiece={handleDropPiece}
                  onDragPiece={handleDragPiece}
                  onDragCancel={clearSelection}
                  onSquareClick={handleSquareClick}
                  premoveEnabled={!fogEnabled && mode !== "local" && isStarted && game.turn() !== playerColor}
                  premoveColor={playerColor}
                  premoveSquares={premove ? [premove.from, premove.to] : premoveSource ? [premoveSource] : []}
                  onPremoveCancel={() => {
                    setPremove(null);
                    setPremoveSource(null);
                  }}
                  selectedSquare={selectedSquare}
                  turn={game.turn()}
                  arrows={threatArrow}
                />
              </div>
            )}

            <PlayerStrip
              color={bottomColor}
              isActive={isStarted && outcome.type === "active" && outcome.turn === bottomColor}
              isWinner={outcome.type === "checkmate" && outcome.winner === bottomColor}
              isGameOver={isGameOver}
              name={playerName(bottomColor)}
              elo={bottomColor === previewPlayerColor ? undefined : previewOpponent.elo}
              countryCode={bottomColor === previewPlayerColor ? "ITA" : opponentCountry}
              material={fogEnabled ? undefined : material}
              avatar={
                mode === "instructor" && botColor === bottomColor
                  ? <InstructorAvatar persona={persona} reactionRank={lastBotReview?.rank} />
                  : mode === "bot" && opponentKind === "bot" && botColor === bottomColor
                    ? evilSelected
                      ? <EvilAvatar photo={evilPhoto} name={evilName.replace(/^Evil\s*/, "")} />
                      : grandmaster
                        ? <GrandmasterAvatar bot={grandmaster} />
                      : specialBot
                        ? <SpecialBotAvatar bot={specialBot} />
                        : <BotAvatar bot={selectedBot} />
                    : undefined
              }
              isThinking={isThinking && botColor === bottomColor}
              clock={clock ?? undefined}
              clockRunning={clock?.running === true && clock.moving === bottomColor && isStarted && !isGameOver}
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
                  <h2>{mode === "bot" ? "Scegli l'avversario" : "Scegli l'istruttore"}</h2>
                </div>

                <div className="side-panel-body setup-scroll">
                  {mode === "bot" ? (
                    <div className="opponent-accordion" role="radiogroup" aria-label="Avversario">
                      {BOT_RANKS.map((rank) => {
                        const bots = CHESS_BOTS.filter((bot) => botRankForElo(bot.elo) === rank.id);
                        if (bots.length === 0) return null;
                        const open = openOpponentSection === rank.id;
                        return (
                          <section className="opponent-accordion-section" key={rank.id}>
                            <button
                              type="button"
                              className="opponent-accordion-trigger"
                              aria-expanded={open}
                              onClick={() => setOpenOpponentSection(open ? null : rank.id)}
                            >
                              <span>{rank.label}</span>
                              <span aria-hidden="true">{open ? "−" : "+"}</span>
                            </button>
                            {open && (
                              <div className="opponent-accordion-content">
                                {bots.map((bot) => (
                                  <button
                                    type="button"
                                    role="radio"
                                    aria-checked={opponentKind === "bot" && selectedBotId === bot.id}
                                    key={bot.id}
                                    className={`opponent-row${opponentKind === "bot" && selectedBotId === bot.id ? " opponent-row--selected" : ""}`}
                                    onClick={() => {
                                      setOpponentKind("bot");
                                      setSelectedBotId(bot.id);
                                      try {
                                        localStorage.setItem("chess-studio-opponent-kind", "bot");
                                        localStorage.setItem("chess-studio-selected-bot", bot.id);
                                      } catch {}
                                    }}
                                  >
                                    <BotAvatar bot={bot} />
                                    <span className="opponent-row-copy">
                                      <strong>{bot.name}</strong>
                                      <span>{bot.style}</span>
                                    </span>
                                    <span className="opponent-row-elo">Elo {bot.elo}</span>
                                  </button>
                                ))}
                              </div>
                            )}
                          </section>
                        );
                      })}

                      <section className="opponent-accordion-section">
                        <button type="button" className="opponent-accordion-trigger" aria-expanded={openOpponentSection === "campioni"} onClick={() => setOpenOpponentSection(openOpponentSection === "campioni" ? null : "campioni")}>
                          <span>Campioni</span><span aria-hidden="true">{openOpponentSection === "campioni" ? "−" : "+"}</span>
                        </button>
                        {openOpponentSection === "campioni" && (
                          <div className="opponent-accordion-content">
                            <p className="opponent-disclaimer">Simulazione, non affiliata al giocatore</p>
                            {GRANDMASTER_BOTS.map((bot) => {
                              const id = `grandmaster:${bot.id}`;
                              const arriving = grandmasterBooks[bot.id] === null;
                              return (
                                <button
                                  type="button"
                                  role="radio"
                                  aria-checked={opponentKind === "bot" && selectedBotId === id}
                                  key={bot.id}
                                  className={`opponent-row${opponentKind === "bot" && selectedBotId === id ? " opponent-row--selected" : ""}`}
                                  onClick={() => {
                                    setOpponentKind("bot");
                                    setSelectedBotId(id);
                                    void loadGrandmasterBook(bot.id);
                                    try {
                                      localStorage.setItem("chess-studio-opponent-kind", "bot");
                                      localStorage.setItem("chess-studio-selected-bot", id);
                                    } catch {}
                                  }}
                                >
                                  <GrandmasterAvatar bot={bot} />
                                  <span className="opponent-row-copy">
                                    <strong>Bot {bot.name}</strong>
                                    {arriving && <span className="grandmaster-arriving">In arrivo</span>}
                                  </span>
                                  <span className="opponent-row-elo">Elo {bot.elo}</span>
                                </button>
                              );
                            })}
                          </div>
                        )}
                      </section>

                      <section className="opponent-accordion-section">
                        <button
                          type="button"
                          className="opponent-accordion-trigger"
                          aria-expanded={openOpponentSection === "speciali"}
                          onClick={() => setOpenOpponentSection(openOpponentSection === "speciali" ? null : "speciali")}
                        >
                          <span>Speciali</span>
                          <span aria-hidden="true">{openOpponentSection === "speciali" ? "−" : "+"}</span>
                        </button>
                        {openOpponentSection === "speciali" && (
                          <div className="opponent-accordion-content">
                            {SPECIAL_BOTS.map((bot) => {
                              if (bot.id === "babbo" && !isSpecialBabboBotVisible()) return null;
                              const id = `special:${bot.id}`;
                              return (
                                <button
                                  type="button"
                                  role="radio"
                                  aria-checked={opponentKind === "bot" && selectedBotId === id}
                                  key={bot.id}
                                  className={`opponent-row${opponentKind === "bot" && selectedBotId === id ? " opponent-row--selected" : ""}`}
                                  onClick={() => {
                                    setOpponentKind("bot");
                                    setSelectedBotId(id);
                                    try {
                                      localStorage.setItem("chess-studio-opponent-kind", "bot");
                                      localStorage.setItem("chess-studio-selected-bot", id);
                                    } catch {}
                                  }}
                                >
                                  <SpecialBotAvatar bot={bot} />
                                  <span className="opponent-row-copy">
                                    <strong>{bot.name}</strong>
                                    <span>{bot.description}</span>
                                    {bot.userColor === "b" && <span>L&apos;utente gioca con il Nero</span>}
                                  </span>
                                  <span className="opponent-row-elo">Elo {bot.elo}</span>
                                </button>
                              );
                            })}
                            {isSpecialBabboBotVisible() && (() => {
                              const bot = getSpecialBabboBot();
                              const id = "special:babbo";
                              return (
                                <button
                                  type="button"
                                  role="radio"
                                  aria-checked={opponentKind === "bot" && selectedBotId === id}
                                  key={bot.id}
                                  className={`opponent-row${opponentKind === "bot" && selectedBotId === id ? " opponent-row--selected" : ""}`}
                                  onClick={() => {
                                    setOpponentKind("bot");
                                    setSelectedBotId(id);
                                    try {
                                      localStorage.setItem("chess-studio-opponent-kind", "bot");
                                      localStorage.setItem("chess-studio-selected-bot", id);
                                    } catch {}
                                  }}
                                >
                                  <SpecialBotAvatar bot={bot} />
                                  <span className="opponent-row-copy">
                                    <strong>{bot.name}</strong>
                                    <span>{bot.description}</span>
                                  </span>
                                  <span className="opponent-row-elo">Elo {bot.elo}</span>
                                </button>
                              );
                            })()}
                            {evilUserId && (
                              <button type="button" role="radio" aria-checked={opponentKind === "bot" && selectedBotId === "evil"} className={`opponent-row${opponentKind === "bot" && selectedBotId === "evil" ? " opponent-row--selected" : ""}`} onClick={() => {
                                setOpponentKind("bot");
                                setSelectedBotId("evil");
                                void loadEvilData();
                                try {
                                  localStorage.setItem("chess-studio-opponent-kind", "bot");
                                  localStorage.setItem("chess-studio-selected-bot", "evil");
                                } catch {}
                              }}>
                                <EvilAvatar photo={evilPhoto} name={evilName.replace(/^Evil\s*/, "")} />
                                <span className="opponent-row-copy"><strong>{evilName}</strong><span>Ripete le tue mosse nelle posizioni già giocate</span></span>
                                <span className="opponent-row-elo">
                                  Elo {evilEstimate.elo}{evilEstimate.provisional ? " (provvisorio)" : ""}
                                </span>
                              </button>
                            )}
                          </div>
                        )}
                      </section>

                      <section className="opponent-accordion-section">
                        <button type="button" className="opponent-accordion-trigger" aria-expanded={openOpponentSection === "motore"} onClick={() => setOpenOpponentSection(openOpponentSection === "motore" ? null : "motore")}>
                          <span>Motore</span><span aria-hidden="true">{openOpponentSection === "motore" ? "−" : "+"}</span>
                        </button>
                        {openOpponentSection === "motore" && (
                          <div className="opponent-accordion-content opponent-engine">
                            <label htmlFor="engine-elo">Elo: <strong>{engineElo === "max" ? "Massima" : engineElo}</strong></label>
                            <input
                              id="engine-elo"
                              type="range"
                              min={ENGINE_ELO_MIN}
                              max={ENGINE_ELO_MAX}
                              step={50}
                              value={engineElo === "max" ? ENGINE_ELO_MAX : engineElo}
                              onChange={(event) => {
                                const elo = Number(event.target.value);
                                setEngineElo(elo);
                                setOpponentKind("engine");
                                try {
                                  localStorage.setItem("chess-studio-opponent-kind", "engine");
                                  localStorage.setItem("chess-studio-engine-elo", String(elo));
                                } catch {}
                              }}
                            />
                            <button type="button" className={`engine-max${engineElo === "max" ? " engine-max--active" : ""}`} aria-pressed={engineElo === "max"} onClick={() => {
                              const next: number | "max" = engineElo === "max" ? 1500 : "max";
                              setEngineElo(next);
                              setOpponentKind("engine");
                              try {
                                localStorage.setItem("chess-studio-opponent-kind", "engine");
                                localStorage.setItem("chess-studio-engine-elo", next === "max" ? "max" : String(next));
                              } catch {}
                            }}>Massima</button>
                          </div>
                        )}
                      </section>

                    </div>
                  ) : (
                    <InstructorPanel
                      elo={instructorElo}
                      onEloChange={(elo) => {
                        instructorChoiceMade.current = true;
                        setInstructorElo(elo);
                      }}
                      eloLocked={false}
                      persona={persona}
                      guardLevel={guardLevel}
                      onGuardLevelChange={(level) => {
                        guardChoiceMade.current = true;
                        setGuardLevel(level);
                      }}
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
                      compact
                    />
                  )}
                </div>

                <div className="setup-footer">
                  <div className="setup-footer-options">
                    <fieldset className="setup-group setup-color">
                      <legend>Colore</legend>
                      <div className="compact-picker" role="radiogroup" aria-label="Colore del giocatore">
                        {(["w", "random", "b"] as const).map((value) => (
                          <button
                            type="button"
                            role="radio"
                            key={value}
                            className={botColorChoice === value ? "compact-option compact-option--active" : "compact-option"}
                            aria-label={value === "w" ? "Bianco" : value === "b" ? "Nero" : "Casuale"}
                            aria-checked={botColorChoice === value}
                            onClick={() => setBotColorChoice(value)}
                          >
                            {value === "w" ? <Image src="/pieces/cburnett/wK.svg" alt="" width={20} height={20} aria-hidden="true" /> : value === "b" ? <Image src="/pieces/cburnett/bK.svg" alt="" width={20} height={20} aria-hidden="true" /> : <ArrowsLeftRight size={18} weight="duotone" aria-hidden="true" />}
                          </button>
                        ))}
                      </div>
                    </fieldset>
                    {mode === "bot" && <div className="setup-time"><TimeControlPicker value={timeControlId} onChange={(control) => setTimeControlId(control.id)} /></div>}
                  </div>
                  {mode === "bot" && opponentKind === "bot" && (
                    <label className="bot-comments-toggle"><span>Commenti del bot</span><input type="checkbox" checked={botComments} onChange={(event) => { setBotComments(event.target.checked); try { localStorage.setItem("chess-studio-bot-comments", String(event.target.checked)); } catch {} }} /></label>
                  )}
                  <Button className="play-button" onClick={() => void startBotGame()}>
                    <Play weight="duotone" aria-hidden="true" />
                    {mode === "bot" ? `Gioca contro ${previewOpponent.name}` : `Gioca con ${persona.name}`}
                  </Button>
                </div>
              </section>
            ) : (
              <section
                id="game-panel"
                role="tabpanel"
                className="side-panel game-panel"
                aria-label="Partita"
              >
                  <header className="game-panel-header">
                    <div className="game-panel-opponent">
                      {mode === "instructor" ? (
                        <InstructorAvatar persona={persona} reactionRank={lastBotReview?.rank} />
                      ) : opponentKind === "bot" ? (
                        evilSelected
                          ? <EvilAvatar photo={evilPhoto} name={evilName.replace(/^Evil\s*/, "")} />
                          : grandmaster
                            ? <GrandmasterAvatar bot={grandmaster} />
                            : specialBot
                              ? <SpecialBotAvatar bot={specialBot} />
                              : <BotAvatar bot={selectedBot} />
                      ) : (
                        <Crown size={40} weight="duotone" aria-hidden="true" />
                      )}
                      <div>
                        <strong>{previewOpponent.name}</strong>
                        {previewOpponent.elo !== undefined && <span>Elo {previewOpponent.elo}</span>}
                        {(selectedOpening?.name || opening?.name) && (
                          <span>{(selectedOpening ?? opening)?.name}</span>
                        )}
                      </div>
                    </div>
                    {mode === "instructor" && (
                      <Button
                        variant="outline"
                        className="game-panel-options"
                        aria-label="Opzioni"
                        onClick={() => setIsInstructorOptionsOpen(true)}
                      >
                        <GearSix size={20} weight="duotone" aria-hidden="true" />
                      </Button>
                    )}
                  </header>
                  <div className="game-comment-card" aria-live="polite">
                    {mode === "instructor" ? (
                      instructor.error ? (
                        <div className="guard-banner guard-banner--checking" role="alert">
                          <span>{instructor.error}</span>
                          <Button variant="outline" className="action-button guard-button" onClick={instructor.retry}>
                            Riprova
                          </Button>
                        </div>
                      ) : isStarted ? (
                        <GuardBanner
                          persona={persona}
                          state={guard}
                          onRetry={undoCurrentMove}
                          onContinue={acknowledgeLastHumanMove}
                          onSkip={acknowledgeLastHumanMove}
                          onShowBest={() => setThreatVisible(true)}
                        />
                      ) : null
                    ) : botComments && opponentKind === "bot" && botSpeech ? (
                      <p role="status">{botSpeech}</p>
                    ) : null}
                  </div>
                  <div className="side-panel-middle game-moves-middle">
                    <div className="side-panel-body">
                      {!fogEnabled && (
                        <MoveList
                          history={history}
                          reviews={mode === "instructor" ? instructor.reviews : undefined}
                          showHeading={false}
                        />
                      )}
                    </div>
                  </div>
                {isGameOver ? (
                  <div className={`side-panel-footer result-panel${outcomeTone ? ` result-panel--${outcomeTone}` : ""}`}>
                    <p>Esito</p>
                    <strong>{hasResigned && mode !== "local" ? "Hai abbandonato la partita" : outcomeLabel(outcome)}</strong>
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
                    {history.length > 0 && (
                      <Button className="play-button" onClick={analyzeFinishedGame}>
                        Analizza partita
                      </Button>
                    )}
                    <Button variant="outline" className="action-button" onClick={startNewGame}>
                      <Plus weight="duotone" aria-hidden="true" />
                      Nuova partita
                    </Button>
                  </div>
                ) : (
                  <div className="side-panel-footer game-footer-actions">
                    <Button variant="outline" className="action-button" onClick={undoCurrentMove} disabled={history.length === 0}>
                      <ArrowUUpLeft weight="duotone" aria-hidden="true" />
                      Annulla
                    </Button>
                    <Button variant="outline" className="action-button" onClick={() => setIsFlipped((flipped) => !flipped)} aria-pressed={isFlipped}>
                      <ArrowCounterClockwise weight="duotone" aria-hidden="true" />
                      Ruota
                    </Button>
                    <Button variant="outline" className="action-button" onClick={startNewGame}>
                      <Plus weight="duotone" aria-hidden="true" />
                      Nuova
                    </Button>
                    {mode !== "local" && (
                      <Button variant="outline" className="action-button resign-button" onClick={() => setIsResignDialogOpen(true)}>
                        <Flag weight="duotone" aria-hidden="true" />
                        Abbandona
                      </Button>
                    )}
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

      {mode === "instructor" && (
        <Dialog open={isInstructorOptionsOpen} onOpenChange={setIsInstructorOptionsOpen}>
          <DialogContent className="instructor-options-dialog">
            <DialogHeader>
              <DialogTitle>Opzioni</DialogTitle>
              <DialogDescription>Regola l&apos;istruttore durante la partita.</DialogDescription>
            </DialogHeader>
            <div className="instructor-options-body">
              <label className="instructor-evaluation-toggle">
                <input
                  type="checkbox"
                  checked={showEvaluation}
                  onChange={(event) => changeShowEvaluation(event.target.checked)}
                />
                <span>Mostra valutazione</span>
              </label>
              <label className="instructor-opening-option" htmlFor="instructor-live-opening">
                Apertura
              </label>
              <select
                id="instructor-live-opening"
                className="instructor-select"
                value={openingId}
                onChange={(event) => setOpeningId(event.target.value)}
              >
                <option value="">Nessuna (partita libera)</option>
                {OPENINGS.map((option) => (
                  <option key={option.id} value={option.id}>{option.name}</option>
                ))}
              </select>
              <div className="instructor-level" role="group" aria-label="Fermami se sbaglio">
                <span className="instructor-level-label">Fermami se sbaglio</span>
                <div className="instructor-segments">
                  {GUARD_LEVELS.map((level) => (
                    <Button
                      key={level.id}
                      variant="outline"
                      className="action-button instructor-segment"
                      aria-pressed={guardLevel === level.id}
                      onClick={() => {
                        guardChoiceMade.current = true;
                        setGuardLevel(level.id);
                      }}
                    >
                      {level.label}
                    </Button>
                  ))}
                </div>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      )}

      {mode !== "local" && (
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
      )}
    </main>
  );
}
