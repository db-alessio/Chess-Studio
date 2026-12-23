"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { Move } from "chess.js";
import { UciEngine } from "@/lib/engine";
import {
  analysePly,
  buildReviews,
  plyKey,
  type AnalysisCache,
  type PlyAnalysis,
} from "@/lib/review";
import { ANALYSIS_ELO } from "../config";

export type AnalysisStatus = "idle" | "analysing" | "done" | "cancelled" | "error";

export function useGameAnalysis(
  moves: readonly Move[] | null,
  initialAnalyses: Record<string, PlyAnalysis> = {},
  initialReady = true,
) {
  const key = moves?.map((move) => `${move.color}:${move.san}:${move.after}`).join("|") ?? "";
  const [analysisState, setAnalysisState] = useState<{ key: string; analyses: Record<string, PlyAnalysis> }>({
    key,
    analyses: key ? initialAnalyses : {},
  });
  const analyses = useMemo(
    () => analysisState.key === key ? analysisState.analyses : initialReady ? initialAnalyses : {},
    [analysisState, initialAnalyses, initialReady, key],
  );
  const [progress, setProgress] = useState({ done: 0, total: moves?.length ?? 0 });
  const [status, setStatus] = useState<AnalysisStatus>("idle");
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);
  const engineRef = useRef<UciEngine | null>(null);
  const cacheRef = useRef<AnalysisCache>(new Map());
  const controllerRef = useRef<AbortController | null>(null);

  useEffect(() => {
    if (!moves || moves.length === 0 || !initialReady) {
      return;
    }
    const engine = new UciEngine();
    engineRef.current = engine;
    const controller = new AbortController();
    controllerRef.current = controller;
    cacheRef.current = new Map();
    queueMicrotask(() => {
      if (!controller.signal.aborted) {
        setStatus("analysing");
        setError(null);
        setProgress({ done: 0, total: moves.length });
      }
    });

    void (async () => {
      try {
        for (let index = 0; index < moves.length; index += 1) {
          if (controller.signal.aborted) {
            setStatus("cancelled");
            return;
          }
          const move = moves[index];
          if (!move) continue;
          const existingKey = plyKey(index, move);
          const existing = initialAnalyses[existingKey];
          if (existing) {
            setProgress({ done: index + 1, total: moves.length });
            continue;
          }
          const analysis = await analysePly(engine, move, cacheRef.current);
          if (controller.signal.aborted) {
            setStatus("cancelled");
            return;
          }
          setAnalysisState((previous) => ({
            key,
            analyses: {
              ...initialAnalyses,
              ...(previous.key === key ? previous.analyses : {}),
              [plyKey(index, move)]: analysis,
            },
          }));
          setProgress({ done: index + 1, total: moves.length });
        }
        setStatus(controller.signal.aborted ? "cancelled" : "done");
      } catch (caught) {
        if (controller.signal.aborted) {
          setStatus("cancelled");
          return;
        }
        setStatus("error");
        setError(caught instanceof Error ? caught.message : "Motore non disponibile.");
      }
    })();

    return () => {
      controller.abort();
      engine.dispose();
      engineRef.current = null;
      setStatus("idle");
    };
  }, [attempt, initialAnalyses, initialReady, key, moves]);

  const reviews = useMemo(
    () => buildReviews(moves ?? [], analyses, ANALYSIS_ELO, null),
    [analyses, moves],
  );

  const cancel = useCallback(() => {
    controllerRef.current?.abort();
    setStatus("cancelled");
  }, []);

  const retry = useCallback(() => {
    controllerRef.current?.abort();
    setStatus("analysing");
    setAttempt((value) => value + 1);
  }, []);

  return { analyses, reviews, progress, status: moves ? status : "idle", error, cancel, retry };
}
