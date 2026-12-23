"use client";

import { Chess, type Move } from "chess.js";
import type { Arrow } from "react-chessboard";
import { useEffect, useMemo, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { GameBoard } from "@/features/game/components/game-board";
import { parsePgn, type ParsePgnResult } from "@/lib/chess";
import { takeGameForAnalysis } from "../handoff";
import { pgnInputSchema } from "../schemas";
import { useGameAnalysis } from "../hooks/use-game-analysis";
import { loadGameAnalysis, saveGameAnalysis } from "../server/game-analysis";
import { ANALYSIS_DEPTH } from "@/lib/review";
import type { PlyAnalysis } from "@/lib/review";
import { buildEvalSeries } from "../series";
import { summarizeGame } from "../summary";
import { AnalysisMoveList } from "./analysis-move-list";
import { EvalBar } from "@/components/ui/eval-bar";
import { EvalChart } from "./eval-chart";
import { MoveDetail } from "./move-detail";
import { SummaryPanel } from "./summary-panel";

type LoadedGame = {
  moves: Move[];
  headers: Record<string, string>;
  result: string;
};

function parseLoadedPgn(text: string): LoadedGame | null {
  const parsed = parsePgn(text);
  return parsed.ok
    ? { moves: parsed.moves, headers: parsed.headers, result: parsed.result }
    : null;
}

export function AnalysisScreen() {
  const [initialGame] = useState<{ loaded: LoadedGame | null; clientGameId?: string; pgn?: string }>(() => {
    const handoff = takeGameForAnalysis();
    return {
      loaded: handoff ? parseLoadedPgn(handoff.pgn) : null,
      clientGameId: handoff?.client_game_id,
      pgn: handoff?.pgn,
    };
  });
  const [loaded, setLoaded] = useState<LoadedGame | null>(initialGame.loaded);
  const [initialAnalyses, setInitialAnalyses] = useState<Record<string, PlyAnalysis>>({});
  const [analysisReady, setAnalysisReady] = useState(!initialGame.clientGameId);
  const savedDoneRef = useRef(new Set<string>());
  const [isFlipped, setIsFlipped] = useState(initialGame.loaded?.headers.Black === "Tu");
  const [text, setText] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [selectedRaw, setSelectedRaw] = useState(-1);
  const [advanced, setAdvanced] = useState(false);
  const [tab, setTab] = useState<"moves" | "chart" | "summary">("moves");
  const moves = loaded?.moves ?? null;
  const selected = moves
    ? Math.max(-1, Math.min(selectedRaw, moves.length - 1))
    : -1;
  useEffect(() => {
    if (!initialGame.clientGameId || !initialGame.pgn) {
      return;
    }
    let cancelled = false;
    void loadGameAnalysis({
      clientGameId: initialGame.clientGameId,
      pgn: initialGame.pgn,
    }).then((result) => {
      if (cancelled) return;
      if (result.ok && result.data) setInitialAnalyses(result.data);
      setAnalysisReady(true);
    });
    return () => {
      cancelled = true;
    };
  }, [initialGame]);

  const activeMoves = analysisReady ? moves : null;
  const analysis = useGameAnalysis(activeMoves, initialAnalyses, analysisReady);

  useEffect(() => {
    if (
      analysis.status !== "done"
      || !initialGame.clientGameId
      || !initialGame.pgn
      || savedDoneRef.current.has(initialGame.clientGameId)
    ) return;
    savedDoneRef.current.add(initialGame.clientGameId);
    void saveGameAnalysis({
      clientGameId: initialGame.clientGameId,
      pgn: initialGame.pgn,
      version: 1,
      depth: ANALYSIS_DEPTH,
      data: analysis.analyses,
    });
  }, [analysis.analyses, analysis.status, initialGame]);
  const series = useMemo(
    () => buildEvalSeries(moves ?? [], analysis.analyses, analysis.reviews),
    [analysis.analyses, analysis.reviews, moves],
  );
  const summary = summarizeGame(analysis.reviews);
  const currentReview = selected >= 0 ? analysis.reviews[selected] ?? null : null;
  const selectedMove = selected >= 0 ? moves?.[selected] : undefined;
  const currentFen = selectedMove?.after
    ?? moves?.[0]?.before
    ?? "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1";
  const currentSeriesScore = series.find((point) => point.index === selected)?.score ?? null;

  const arrows = useMemo(() => {
    if (!advanced || !selectedMove || !currentReview?.bestSan) return [] as Arrow[];
    const chess = new Chess(selectedMove.before);
    const best = chess.moves({ verbose: true }).find((move) => move.san === currentReview.bestSan);
    return best
      ? [{ startSquare: best.from, endSquare: best.to, color: "#ffaa00" }]
      : [];
  }, [advanced, currentReview, selectedMove]);

  useEffect(() => {
    const activeMoves = moves;
    if (!activeMoves) return;
    const activeMovesLength = activeMoves.length;
    function handleKey(event: KeyboardEvent) {
      const target = event.target as HTMLElement | null;
      if (target?.tagName === "INPUT" || target?.tagName === "TEXTAREA" || target?.isContentEditable) return;
      if (event.key === "ArrowLeft") setSelectedRaw((value) => Math.max(-1, value - 1));
      if (event.key === "ArrowRight") setSelectedRaw((value) => Math.min(activeMovesLength - 1, value + 1));
      if (event.key === "Home") setSelectedRaw(-1);
      if (event.key === "End") setSelectedRaw(activeMovesLength - 1);
    }
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [moves]);

  function loadText(value: string) {
    const schemaResult = pgnInputSchema.safeParse(value);
    if (!schemaResult.success) {
      setError(schemaResult.error.issues[0]?.message ?? "Il PGN non è valido.");
      return;
    }
    const parsed = parsePgn(schemaResult.data);
    if (!parsed.ok) {
      const messages: Record<Exclude<ParsePgnResult, { ok: true }>["reason"], string> = {
        empty: "Il PGN è vuoto.",
        "too-long": "Il PGN è troppo lungo.",
        illegal: "Il PGN contiene una mossa illegale.",
        "too-many-moves": "Il PGN supera il limite di 400 semimosse.",
        "no-moves": "Il PGN non contiene mosse.",
      };
      setError(messages[parsed.reason]);
      return;
    }
    setError(null);
    setSelectedRaw(-1);
    setLoaded({ moves: parsed.moves, headers: parsed.headers, result: parsed.result });
    setIsFlipped(parsed.headers.Black === "Tu");
  }

  async function readFile(file: File | undefined) {
    if (!file) return;
    try {
      const value = await file.text();
      setText(value);
      loadText(value);
    } catch {
      setError("Non è stato possibile leggere il file PGN.");
    }
  }

  if (!loaded) {
    return (
      <main className="analysis-page">
        <header className="analysis-heading">
          <p className="eyebrow">ANALISI</p>
          <h1>Analizza una partita</h1>
          <p>Incolla un PGN o carica un file locale.</p>
        </header>
        <section className="analysis-input-card">
          <label htmlFor="pgn-input">Incolla qui il PGN</label>
          <textarea
            id="pgn-input"
            value={text}
            onChange={(event) => setText(event.target.value)}
            placeholder="1. e4 e5 2. Nf3 Nc6"
          />
          {error && <p className="analysis-error" role="alert">{error}</p>}
          <input
            type="file"
            accept=".pgn,text/plain"
            aria-label="Carica file PGN"
            onChange={(event) => void readFile(event.target.files?.[0])}
          />
          <Button type="button" onClick={() => loadText(text)}>Analizza</Button>
          <p>Puoi arrivare qui dal pulsante “Analizza partita” dopo una partita finita.</p>
        </section>
      </main>
    );
  }

  const whiteName = loaded.headers.White ?? "Bianco";
  const blackName = loaded.headers.Black ?? "Nero";
  const statusLabel =
    analysis.status === "done"
      ? "Analisi completata"
      : analysis.status === "cancelled"
        ? "Analisi annullata"
        : analysis.status === "error"
          ? analysis.error ?? "Errore del motore"
          : `Analizzo la mossa ${analysis.progress.done + 1} di ${analysis.progress.total}`;

  return (
    <main className="analysis-page">
      <header className="analysis-heading">
        <p className="eyebrow">ANALISI POST PARTITA</p>
        <h1>{whiteName} — {blackName}</h1>
        <p>Risultato: {loaded.result === "*" ? "Risultato non indicato" : loaded.result}</p>
      </header>

      <label className="analysis-details-toggle">
        <input type="checkbox" checked={advanced} onChange={(event) => setAdvanced(event.target.checked)} />
        Dettagli avanzati
      </label>

      <div className="analysis-progress" aria-live="polite">
        <span>{statusLabel}</span>
        {analysis.status === "analysing" && <Button onClick={analysis.cancel}>Annulla</Button>}
        {analysis.status === "cancelled" && <Button onClick={analysis.retry}>Riprendi</Button>}
        {analysis.status === "error" && <Button onClick={analysis.retry}>Riprova</Button>}
      </div>

      <div className="analysis-layout">
        <section className="analysis-board-column" aria-label="Scacchiera di analisi">
          <EvalBar score={currentSeriesScore} bottomColor={isFlipped ? "b" : "w"} />
          <GameBoard
            fen={currentFen}
            flipped={isFlipped}
            isGameOver={true}
            interactionLocked={true}
            legalMoves={[]}
            lastMove={selectedMove}
            moveBadge={
              selectedMove && currentReview
                ? { square: selectedMove.to, rank: currentReview.rank }
                : null
            }
            onDropPiece={() => false}
            onDragPiece={() => undefined}
            onDragCancel={() => undefined}
            onSquareClick={() => undefined}
            selectedSquare={null}
            turn={selectedMove?.color === "b" ? "w" : "b"}
            arrows={arrows}
          />
          <div className="analysis-navigation">
            <Button type="button" onClick={() => setIsFlipped((value) => !value)}>Ruota</Button>
            <Button onClick={() => setSelectedRaw(-1)} aria-label="Prima posizione">Prima</Button>
            <Button onClick={() => setSelectedRaw((value) => Math.max(-1, value - 1))}>Precedente</Button>
            <Button onClick={() => setSelectedRaw((value) => Math.min((moves?.length ?? 1) - 1, value + 1))}>Successiva</Button>
            <Button onClick={() => setSelectedRaw((moves?.length ?? 1) - 1)} aria-label="Ultima posizione">Ultima</Button>
          </div>
        </section>

        <aside className="analysis-side-panel">
          <div className="analysis-tabs" role="tablist">
            {(["moves", "chart", "summary"] as const).map((name) => (
              <Button
                key={name}
                role="tab"
                aria-selected={tab === name}
                onClick={() => setTab(name)}
              >
                {name === "moves" ? "Mosse" : name === "chart" ? "Grafico" : "Riepilogo"}
              </Button>
            ))}
          </div>
          {tab === "moves" && (
            <AnalysisMoveList
              moves={moves ?? []}
              reviews={analysis.reviews}
              selected={selected}
              onSelect={setSelectedRaw}
            />
          )}
          {tab === "chart" && (
            <EvalChart
              data={series}
              selected={selected}
              onSelect={setSelectedRaw}
              whiteAccuracy={summary.w.accuracy}
              blackAccuracy={summary.b.accuracy}
            />
          )}
          {tab === "summary" && <SummaryPanel reviews={analysis.reviews} status={analysis.status} />}
          <MoveDetail review={currentReview} selected={selected} advanced={advanced} />
        </aside>
      </div>
    </main>
  );
}
