"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Chess, type Move } from "chess.js";
import { UciEngine, type EngineSearchLimits } from "@/lib/engine/uci-engine";
import type { ChessMoveRecord, Color } from "@/lib/chess";
import type { Opening } from "@/lib/chess";
import { STOCKFISH_SCRIPT_URL } from "@/lib/engine";
import { getRepertoireMove } from "@/features/instructor/repertoire";
import type { BotLevel, BotStrength } from "./bot-strength";
import { choosePersonalMove, type PersonalMoveBook } from "./evil";
import { isSacrifice } from "@/lib/chess/tactics";
import {
  chooseBabboGiftMove,
  chooseSpecialStyleMove,
  getAlienGambitMove,
  shouldUndoBaro,
  type EngineLineForStyle,
} from "./special-bots";

export type BotLevelConfig = {
  label: string;
  description: string;
  skill: number;
  depth: number;
  movetime: number;
  randomChance: number;
};

export const BOT_LEVELS: Record<BotLevel, BotLevelConfig> = {
  1: { label: "Principiante", description: "Mosse molto semplici", skill: 0, depth: 3, movetime: 240, randomChance: 0.32 },
  2: { label: "Base", description: "Qualche idea tattica", skill: 3, depth: 4, movetime: 320, randomChance: 0.16 },
  3: { label: "Intermedio", description: "Gioco equilibrato", skill: 7, depth: 6, movetime: 460, randomChance: 0.06 },
  4: { label: "Esperto", description: "Calcolo più preciso", skill: 11, depth: 8, movetime: 620, randomChance: 0 },
  5: { label: "Avanzato", description: "Partite impegnative", skill: 15, depth: 10, movetime: 820, randomChance: 0 },
  6: { label: "Forte", description: "Massima forza", skill: 20, depth: 12, movetime: 1050, randomChance: 0 },
};

type UseBotEngineOptions = {
  enabled: boolean;
  paused?: boolean;
  botColor: Color;
  strength: BotStrength;
  moves: readonly ChessMoveRecord[];
  turn: Color;
  isGameOver: boolean;
  onMove: (move: ChessMoveRecord, source?: "book" | "engine" | "repertoire" | "gift") => void;
  onRollback?: (count: number) => void;
  onBaroExcuse?: () => void;
  opening?: Opening | null;
  personalBook?: PersonalMoveBook | null;
  grandmasterId?: string;
  specialBotId?: "alien" | "wall" | "kamikaze" | "exchanger" | "fog" | "baro" | "babbo";
};

export type BotEngineStatus = "idle" | "loading" | "ready" | "error";

function parseBestMove(move: string): ChessMoveRecord {
  const match = /^([a-h][1-8])([a-h][1-8])([qrbn])?$/.exec(move);
  if (!match) {
    throw new Error(`Mossa del bot non valida: ${move}`);
  }
  return {
    from: match[1] as ChessMoveRecord["from"],
    to: match[2] as ChessMoveRecord["to"],
    ...(match[3] ? { promotion: match[3] as NonNullable<ChessMoveRecord["promotion"]> } : {}),
  };
}

function toChessMoveRecord(move: Move): ChessMoveRecord {
  if (move.promotion && !["q", "r", "b", "n"].includes(move.promotion)) {
    throw new Error(`Promozione del bot non valida: ${move.promotion}`);
  }
  return {
    from: move.from,
    to: move.to,
    ...(move.promotion
      ? { promotion: move.promotion as NonNullable<ChessMoveRecord["promotion"]> }
      : {}),
  };
}

function randomMove(moves: readonly ChessMoveRecord[]): ChessMoveRecord {
  const move = moves[Math.floor(Math.random() * moves.length)];
  if (!move) {
    throw new Error("Nessuna mossa disponibile per il bot");
  }
  return move;
}

export function useBotEngine({
  enabled,
  paused = false,
  botColor,
  strength,
  moves,
  turn,
  isGameOver,
  onMove,
  opening = null,
  personalBook = null,
  grandmasterId,
  specialBotId,
  onRollback,
  onBaroExcuse,
}: UseBotEngineOptions) {
  const engineRef = useRef<UciEngine | null>(null);
  const readyEngineRef = useRef<UciEngine | null>(null);
  const baroUsedRef = useRef(false);
  const [engineStatus, setEngineStatus] = useState<BotEngineStatus>("idle");
  const [isThinking, setIsThinking] = useState(false);
  const uciOptionsKey = JSON.stringify(strength.uciOptions);
  const uciOptions = useMemo(() => strength.uciOptions, [uciOptionsKey]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (moves.length === 0) {
      baroUsedRef.current = false;
    }
  }, [moves.length]);

  useEffect(() => {
    if (!enabled) {
      return;
    }

    let active = true;
    const worker = new Worker(STOCKFISH_SCRIPT_URL);
    const engine = new UciEngine(worker, { timeoutMs: 20_000 });
    engineRef.current = engine;

    void (async () => {
      try {
        if (active) {
          setEngineStatus("loading");
        }
        await engine.initialize();
        await engine.setOptions(uciOptions);
        if (active && engineRef.current === engine) {
          readyEngineRef.current = engine;
          setEngineStatus("ready");
        }
      } catch (error) {
        if (active) {
          console.error("Impossibile inizializzare Stockfish", error);
          setEngineStatus("error");
        }
      }
    })();

    return () => {
      active = false;
      if (engineRef.current === engine) {
        readyEngineRef.current = null;
      }
      engineRef.current = null;
      engine.close();
      // Evita che il motore successivo erediti lo stato "ready" della istanza precedente.
      setEngineStatus("idle");
    };
  }, [enabled, uciOptions]);

  useEffect(() => {
    const engine = engineRef.current;
    const initializedEngine = readyEngineRef.current;
    const repertoireMove = getRepertoireMove(opening, moves, botColor);
    if (
      !enabled
      || paused
      || isGameOver
      || turn !== botColor
      || (!repertoireMove && (
        engineStatus !== "ready"
        || !engine
        || initializedEngine !== engine
      ))
    ) {
      return;
    }

    let active = true;
    const naturalDelay = strength.thinkDelayMs + Math.floor(Math.random() * 300);
    queueMicrotask(() => {
      if (active) {
        setIsThinking(true);
      }
    });

    const timer = setTimeout(() => {
      void (async () => {
        try {
          if (repertoireMove) {
            if (active) onMove(repertoireMove, "repertoire");
            return;
          }
          const game = new Chess();
          for (const move of moves) {
            game.move(move);
          }
          const personalMove = personalBook
            ? choosePersonalMove(personalBook, game.fen(), botColor)
            : null;
          if (personalMove) {
            if (active) onMove(personalMove, "book");
            return;
          }
          if (!engine) return;

          let move: ChessMoveRecord;
          if (specialBotId === "baro") {
            const history = game.history({ verbose: true });
            if (shouldUndoBaro(history, botColor, baroUsedRef.current)) {
              baroUsedRef.current = true;
              const rolledBackMoves = moves.slice(0, Math.max(0, moves.length - 2));
              onRollback?.(2);
              onBaroExcuse?.();
              engine.setPosition(rolledBackMoves.map((item) => `${item.from}${item.to}${item.promotion ?? ""}`));
              await engine.setOptions({ "MultiPV": 3 });
              const limits: EngineSearchLimits = strength.limits;
              const lines = await engine.goLines(limits, 3);
              const previous = moves.at(-2);
              const previousUci = previous ? `${previous.from}${previous.to}${previous.promotion ?? ""}` : "";
              const alternative = lines.find((line) => line.move !== previousUci)?.move ?? lines[0]?.move;
              move = parseBestMove(alternative ?? await engine.go(limits));
            } else {
              engine.setPosition(moves.map((item) => `${item.from}${item.to}${item.promotion ?? ""}`));
              move = parseBestMove(await engine.go(strength.limits));
            }
          } else if (specialBotId === "alien") {
            const alienMove = getAlienGambitMove(moves);
            if (alienMove) {
              move = alienMove;
            } else {
              engine.setPosition(moves.map((item) => `${item.from}${item.to}${item.promotion ?? ""}`));
              move = parseBestMove(await engine.go(strength.limits));
            }
          } else if (specialBotId === "babbo") {
            const botMoveCount = game.history({ verbose: true }).filter((item) => item.color === botColor).length;
            const giftMove = (botMoveCount + 1) % 8 === 0
              ? chooseBabboGiftMove(game.fen())
              : null;
            if (giftMove) {
              if (active) onMove(giftMove, "gift");
              return;
            }
            engine.setPosition(moves.map((item) => `${item.from}${item.to}${item.promotion ?? ""}`));
            move = parseBestMove(await engine.go(strength.limits));
          } else if (specialBotId === "wall" || specialBotId === "kamikaze" || specialBotId === "exchanger") {
            const limits: EngineSearchLimits = strength.limits;
            engine.setPosition(moves.map((item) => `${item.from}${item.to}${item.promotion ?? ""}`));
            await engine.setOptions({ "MultiPV": 3 });
            const lines = await engine.goLines(limits, 3);
            move = chooseSpecialStyleMove(
              lines as EngineLineForStyle[],
              specialBotId,
              game.fen(),
            ) ?? parseBestMove(await engine.go(limits));
          } else if (Math.random() < strength.randomChance) {
            move = randomMove(game.moves({ verbose: true }).map(toChessMoveRecord));
          } else {
            const limits: EngineSearchLimits = strength.limits;
            engine.setPosition(moves.map((item) => `${item.from}${item.to}${item.promotion ?? ""}`));
            if (grandmasterId === "tal") {
              await engine.setOptions({ "MultiPV": 3 });
              const lines = await engine.goLines(limits, 3);
              const bestCp = lines[0]?.cp ?? 0;
              let selected = lines[0]?.move;
              for (const line of lines.slice(1)) {
                if (bestCp - line.cp > 150) continue;
                const parsed = /^([a-h][1-8])([a-h][1-8])([qrbn])?$/.exec(line.move);
                if (!parsed) continue;
                const candidate = parsed;
                const candidateGame = new Chess(game.fen());
                const moveResult = candidateGame.move({
                  from: candidate[1] as ChessMoveRecord["from"],
                  to: candidate[2] as ChessMoveRecord["to"],
                  ...(candidate[3] ? { promotion: candidate[3] as NonNullable<ChessMoveRecord["promotion"]> } : {}),
                });
                if (isSacrifice(moveResult, 2705)) {
                  selected = line.move;
                  break;
                }
              }
              move = parseBestMove(selected ?? await engine.go(limits));
            } else {
              move = parseBestMove(await engine.go(limits));
            }
          }

          if (active) {
            onMove(move, "engine");
          }
        } catch (error) {
          if (active) {
            console.error("Stockfish non è riuscito a calcolare una mossa", error);
            setEngineStatus("error");
          }
        } finally {
          if (active) {
            setIsThinking(false);
          }
        }
      })();
    }, naturalDelay);

    return () => {
      active = false;
      clearTimeout(timer);
      queueMicrotask(() => setIsThinking(false));
      if (engine) void engine.stop();
    };
  }, [botColor, engineStatus, enabled, grandmasterId, isGameOver, moves, onMove, onBaroExcuse, onRollback, opening, paused, personalBook, specialBotId, strength, turn]);

  return {
    engineStatus,
    isThinking,
  };
}
