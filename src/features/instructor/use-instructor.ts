"use client";

import type { Move } from "chess.js";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { Opening } from "@/lib/chess";
import { UciEngine } from "@/lib/engine";
import {
  analysePly,
  buildReviews,
  plyKey,
  type AnalysisCache,
  type PlyAnalysis,
} from "@/lib/review";

interface UseInstructorOptions {
  moves: readonly Move[];
  enabled: boolean;
  paused?: boolean;
  elo: number;
  repertoire: Opening | null;
}

export function useInstructor({ moves, enabled, paused = false, elo, repertoire }: UseInstructorOptions) {
  const [analyses, setAnalyses] = useState<Record<string, PlyAnalysis>>({});
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);
  const engineRef = useRef<UciEngine | null>(null);
  const pendingRef = useRef(new Set<string>());
  const cacheRef = useRef<AnalysisCache>(new Map());

  // Un motore nuovo a ogni attivazione e a ogni "riprova".
  useEffect(() => {
    if (!enabled) return;
    const engine = new UciEngine();
    engineRef.current = engine;
    const pending = pendingRef.current;
    return () => {
      engineRef.current = null;
      engine.dispose();
      pending.clear();
    };
  }, [enabled, attempt]);

  // Analizza le semimosse che non hanno ancora un risultato.
  useEffect(() => {
    const engine = engineRef.current;
    if (!enabled || paused || !engine || error) return;

    moves.forEach((move, index) => {
      const key = plyKey(index, move);
      if (analyses[key] || pendingRef.current.has(key)) return;
      pendingRef.current.add(key);
      analysePly(engine, move, cacheRef.current)
        .then((result) => {
          pendingRef.current.delete(key);
          setAnalyses((previous) => ({ ...previous, [key]: result }));
        })
        .catch(() => {
          pendingRef.current.delete(key);
          if (engineRef.current !== engine) return;
          setError("Motore non disponibile. Controlla che public/stockfish/ contenga i file.");
        });
    });
  }, [enabled, paused, moves, analyses, error, attempt]);

  const reviews = useMemo(
    () => buildReviews(moves, analyses, elo, repertoire),
    [moves, analyses, elo, repertoire],
  );

  const busy = enabled && !error && reviews.some((review) => review === null);
  const retry = useCallback(() => {
    setError(null);
    setAttempt((value) => value + 1);
  }, []);

  return { analyses, reviews, busy, error, retry };
}
