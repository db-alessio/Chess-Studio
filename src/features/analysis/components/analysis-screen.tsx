"use client";

import { Chess, type Move } from "chess.js";
import type { Arrow } from "react-chessboard";
import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { GameBoard } from "@/features/game/components/game-board";
import { parsePgn, type ParsePgnResult } from "@/lib/chess";
import { getLegalMoves, isChessSquare, moveToUci, uciToMove } from "@/lib/chess";
import type { Color, PromotionPiece, Square } from "@/lib/chess";
import { UciEngine } from "@/lib/engine";
import { takeGameForAnalysis } from "../handoff";
import { pgnInputSchema } from "../schemas";
import { useGameAnalysis } from "../hooks/use-game-analysis";
import { loadGameAnalysis, saveGameAnalysis } from "../server/game-analysis";
import { ANALYSIS_DEPTH, analysePly, judgeTrialMove, plyKey, type TrialJudgement } from "@/lib/review";
import type { PlyAnalysis } from "@/lib/review";
import { buildEvalSeries } from "../series";
import { ANALYSIS_ELO } from "../config";
import { summarizeGame } from "../summary";
import { AnalysisMoveList } from "./analysis-move-list";
import { EvalBar } from "@/components/ui/eval-bar";
import { EvalChart } from "./eval-chart";
import { MoveDetail } from "./move-detail";
import { SummaryPanel } from "./summary-panel";
import { PromotionDialog } from "@/features/game/components/promotion-dialog";
import { chooseChessSound, playChessSound, readSoundMuted } from "@/lib/sound";
import { bestMoveArrow } from "../best-move-arrow";
import { PlayerStrip } from "@/features/game/components/player-strip";
import { BotAvatar } from "@/features/game/components/bot-avatar";
import { EvilAvatar } from "@/features/game/components/evil-avatar";
import { GrandmasterAvatar } from "@/features/game/components/grandmaster-avatar";
import { InstructorAvatar } from "@/features/instructor";
import { CHESS_BOTS } from "@/features/game/bots";
import { GRANDMASTER_BOTS } from "@/features/game/grandmasters";
import { PERSONAS } from "@/features/instructor/personas";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { estimateChessStudioElo, type EloGame } from "@/features/game/evil";
import {
  ArrowsClockwise,
  CaretLeft,
  CaretRight,
  GearSix,
  Pause,
  Play,
  SkipBack,
  SkipForward,
} from "@/components/ui/phosphor-icons";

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
  const [userKnownElo, setUserKnownElo] = useState<number | null>(null);
  const [selectedRaw, setSelectedRaw] = useState(-1);
  const [advanced, setAdvanced] = useState(false);
  const [arrows, setArrows] = useState(true);
  const [moveBadge, setMoveBadge] = useState(true);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [tab, setTab] = useState<"moves" | "summary">("moves");
  const [isPlaying, setIsPlaying] = useState(false);
  const [trialIndex, setTrialIndex] = useState<number | null>(null);
  const [trialGame, setTrialGame] = useState<Chess | null>(null);
  const [trialSelected, setTrialSelected] = useState<Square | null>(null);
  const [trialPromotion, setTrialPromotion] = useState<{
    from: Square;
    to: Square;
    color: Color;
  } | null>(null);
  const [trialLastMove, setTrialLastMove] = useState<Move | null>(null);
  const [trialOutcome, setTrialOutcome] = useState<TrialJudgement | null>(null);
  const [trialBusy, setTrialBusy] = useState(false);
  const moves = loaded?.moves ?? null;
  const selected = moves
    ? Math.max(-1, Math.min(selectedRaw, moves.length - 1))
    : -1;
  const soundSelectedRef = useRef(-1);
  useEffect(() => {
    if (readSoundMuted()) {
      soundSelectedRef.current = selected;
      return;
    }
    if (selected > soundSelectedRef.current && moves?.[selected]) {
      playChessSound(chooseChessSound(moves[selected]));
    }
    soundSelectedRef.current = selected;
  }, [moves, selected]);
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

  useEffect(() => {
    const supabase = createSupabaseBrowserClient();
    if (!supabase) return;
    let cancelled = false;
    void supabase
      .from("games")
      .select("played_at,result,user_color,opponent_elo")
      .order("played_at", { ascending: false })
      .limit(200)
      .then(({ data }) => {
        if (cancelled) return;
        const eloGames: EloGame[] = (data ?? []).flatMap((row) => {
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
        setUserKnownElo(estimate.validCount > 0 ? estimate.elo : null);
      });
    return () => {
      cancelled = true;
    };
  }, []);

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

  const bestArrows = useMemo(() => {
    if (selected < 0 || !selectedMove) return [] as Arrow[];
    const selectedAnalysis = analysis.analyses[plyKey(selected, selectedMove)];
    return bestMoveArrow({
      move: selectedMove,
      review: currentReview,
      analysis: selectedAnalysis,
    });
  }, [analysis.analyses, currentReview, selected, selectedMove]);

  useEffect(() => {
    const activeMoves = moves;
    if (!activeMoves) return;
    const activeMovesLength = activeMoves.length;
    function handleKey(event: KeyboardEvent) {
      const target = event.target as HTMLElement | null;
      if (target?.tagName === "INPUT" || target?.tagName === "TEXTAREA" || target?.isContentEditable) return;
      if (trialIndex !== null) return;
      if (event.key === "ArrowLeft") setSelectedRaw((value) => Math.max(-1, value - 1));
      if (event.key === "ArrowRight") setSelectedRaw((value) => Math.min(activeMovesLength - 1, value + 1));
      if (event.key === "Home") setSelectedRaw(-1);
      if (event.key === "End") setSelectedRaw(activeMovesLength - 1);
    }
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [moves, trialIndex]);

  useEffect(() => {
    if (!isPlaying || !moves) return;
    const timer = window.setInterval(() => {
      setSelectedRaw((value) => {
        if (value >= moves.length - 1) {
          setIsPlaying(false);
          return moves.length - 1;
        }
        return value + 1;
      });
    }, 900);
    return () => window.clearInterval(timer);
  }, [isPlaying, moves]);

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
    returnToGame();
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

  function resetTrialPosition(index = trialIndex) {
    if (index === null) return;
    const move = moves?.[index];
    if (!move) return;
    setTrialIndex(index);
    setTrialGame(new Chess(move.before));
    setTrialSelected(null);
    setTrialPromotion(null);
    setTrialLastMove(null);
    setTrialOutcome(null);
    setTrialBusy(false);
  }

  function startTrial(index: number) {
    resetTrialPosition(index);
  }

  function returnToGame() {
    setTrialIndex(null);
    setTrialGame(null);
    setTrialSelected(null);
    setTrialPromotion(null);
    setTrialLastMove(null);
    setTrialOutcome(null);
    setTrialBusy(false);
  }

  function selectTrialSquare(square: Square) {
    if (!trialGame || trialOutcome || trialBusy || trialGame.isGameOver()) return;
    if (trialSelected && trialSelected !== square) {
      if (playTrialMove(trialSelected, square)) return;
    }
    const piece = trialGame.get(square);
    setTrialSelected(piece?.color === trialGame.turn() ? square : null);
  }

  function playTrialMove(from: Square, to: Square, promotion?: PromotionPiece): boolean {
    if (!trialGame || trialIndex === null || trialOutcome || trialBusy) return false;
    const candidates = getLegalMoves(trialGame, from).filter((move) => move.to === to);
    if (candidates.length === 0) return false;
    if (candidates.some((move) => move.promotion) && !promotion) {
      const piece = trialGame.get(from);
      if (!piece) return false;
      setTrialPromotion({ from, to, color: piece.color });
      return true;
    }

    let candidate: Move;
    try {
      candidate = trialGame.move({
        from,
        to,
        ...(promotion ? { promotion } : {}),
      });
    } catch {
      return false;
    }
    setTrialSelected(null);
    setTrialPromotion(null);
    setTrialLastMove(candidate);
    setTrialBusy(true);
    setTrialGame(new Chess(trialGame.fen()));

    const originalMove = moves?.[trialIndex];
    const originalAnalysis = originalMove
      ? analysis.analyses[plyKey(trialIndex, originalMove)]
      : undefined;
    void (async () => {
      const engine = new UciEngine();
      try {
        const candidateAnalysis = await analysePly(
          engine,
          candidate,
          new Map(),
        );
        const result = judgeTrialMove({
          elo: ANALYSIS_ELO,
          bestLine: originalAnalysis?.before[0],
          candidateUci: moveToUci(candidate),
          candidateAnalysis,
        });
        setTrialOutcome(result);
      } finally {
        engine.dispose();
        setTrialBusy(false);
      }
    })();
    return true;
  }

  function showSolution() {
    if (trialIndex === null) return;
    const move = moves?.[trialIndex];
    const originalAnalysis = move
      ? analysis.analyses[plyKey(trialIndex, move)]
      : undefined;
    if (!move || !originalAnalysis?.before[0]) return;
    const solution = uciToMove(move.before, originalAnalysis.before[0].move);
    if (!solution) return;
    const game = new Chess(move.before);
    const played = game.move({
      from: solution.from,
      to: solution.to,
      ...(solution.promotion ? { promotion: solution.promotion } : {}),
    });
    setTrialGame(game);
    setTrialLastMove(played);
    setTrialSelected(null);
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

  const whiteName = loaded.headers.White && loaded.headers.White !== "?"
    ? loaded.headers.White
    : "Bianco";
  const blackName = loaded.headers.Black && loaded.headers.Black !== "?"
    ? loaded.headers.Black
    : "Nero";
  const userColor: "w" | "b" | null =
    whiteName === "Tu" ? "w" : blackName === "Tu" ? "b" : null;
  const isFinished = loaded.result !== "*";
  const statusLabel =
    analysis.status === "done"
      ? "Analisi completata"
      : analysis.status === "cancelled"
        ? "Analisi annullata"
        : analysis.status === "error"
          ? analysis.error ?? "Errore del motore"
          : `Analizzo la mossa ${analysis.progress.done + 1} di ${analysis.progress.total}`;
  const topColor: Color = isFlipped ? "w" : "b";
  const bottomColor: Color = topColor === "w" ? "b" : "w";
  const profileFor = (name: string) => {
    const standard = CHESS_BOTS.find((bot) => bot.name === name || name.includes(bot.name));
    if (standard) return <BotAvatar bot={standard} />;
    const grandmaster = GRANDMASTER_BOTS.find((bot) => name.includes(bot.name));
    if (grandmaster) return <GrandmasterAvatar bot={grandmaster} />;
    const instructor = PERSONAS.find((persona) => name.includes(persona.name));
    if (instructor) return <InstructorAvatar persona={instructor} />;
    if (/^Evil/i.test(name)) return <EvilAvatar photo={null} name={name.replace(/^Evil\s*/, "")} />;
    return undefined;
  };
  const eloFor = (name: string): number | undefined => {
    const standard = CHESS_BOTS.find((bot) => bot.name === name || name.includes(bot.name));
    if (standard) return standard.elo;
    const grandmaster = GRANDMASTER_BOTS.find((bot) => name.includes(bot.name));
    if (grandmaster) return grandmaster.elo;
    const instructor = PERSONAS.find((persona) => name.includes(persona.name));
    if (instructor) return instructor.elo;
    return undefined;
  };

  return (
    <main className="analysis-page">
      <div className="analysis-layout">
        <section className="analysis-board-column" aria-label="Scacchiera di analisi">
          <PlayerStrip
            color={topColor}
            isActive={false}
            isWinner={false}
            isGameOver={false}
            name={topColor === "w" ? whiteName : blackName}
            elo={eloFor(topColor === "w" ? whiteName : blackName)}
            countryCode={(topColor === "w" ? whiteName : blackName) === "Tu" ? "ITA" : undefined}
            avatar={profileFor(topColor === "w" ? whiteName : blackName)}
          />
          <div className="analysis-board-and-eval">
            {trialIndex === null && (
              <EvalBar score={currentSeriesScore} bottomColor={isFlipped ? "b" : "w"} />
            )}
            <div className="analysis-board-frame">
              <GameBoard
            fen={trialGame?.fen() ?? currentFen}
            flipped={isFlipped}
            isGameOver={trialIndex === null}
            interactionLocked={trialIndex === null || trialBusy || trialOutcome !== null}
            legalMoves={
              trialIndex !== null && trialGame && trialSelected && !trialOutcome && !trialBusy
                ? getLegalMoves(trialGame, trialSelected)
                : []
            }
            lastMove={trialIndex !== null ? trialLastMove ?? undefined : selectedMove}
            moveBadge={
              trialIndex === null && moveBadge && selectedMove && currentReview
                ? { square: selectedMove.to, rank: currentReview.rank }
                : null
            }
            onDropPiece={(from, to) =>
              trialIndex !== null
                ? playTrialMove(from as Square, to as Square)
                : false
            }
            onDragPiece={(square) => {
              if (trialIndex !== null && isChessSquare(square)) setTrialSelected(square);
            }}
            onDragCancel={() => trialIndex !== null && setTrialSelected(null)}
            onSquareClick={(square) => {
              if (trialIndex !== null && isChessSquare(square)) selectTrialSquare(square);
            }}
            selectedSquare={trialIndex !== null ? trialSelected : null}
            turn={trialGame?.turn() ?? (selectedMove?.color === "b" ? "w" : "b")}
            automaticArrows={trialIndex !== null || !arrows ? [] : bestArrows}
            />
            </div>
          </div>
          <PlayerStrip
            color={bottomColor}
            isActive={false}
            isWinner={false}
            isGameOver={false}
            name={bottomColor === "w" ? whiteName : blackName}
            elo={eloFor(bottomColor === "w" ? whiteName : blackName)}
            countryCode={(bottomColor === "w" ? whiteName : blackName) === "Tu" ? "ITA" : undefined}
            avatar={profileFor(bottomColor === "w" ? whiteName : blackName)}
          />
        </section>

        <aside className="analysis-side-panel">
          <header className="analysis-panel-header">
            <div className="analysis-panel-title">
              <h1>{whiteName} — {blackName}</h1>
              <p>Risultato: {loaded.result === "*" ? "Non indicato" : loaded.result}</p>
              <p className="analysis-status" aria-live="polite">{statusLabel}</p>
            </div>
            <div className="analysis-panel-tools">
              <Button
                variant="outline"
                className="analysis-icon-button"
                onClick={() => setIsFlipped((value) => !value)}
                aria-label="Ruota scacchiera"
              ><ArrowsClockwise size={22} weight="fill" /></Button>
              <Button
                variant="outline"
                className="analysis-icon-button"
                onClick={() => setSettingsOpen(true)}
                aria-label="Impostazioni analisi"
                aria-haspopup="dialog"
              ><GearSix size={22} weight="fill" /></Button>
            </div>
          </header>
          {trialIndex !== null ? (
            <section className="analysis-trial-panel" aria-live="polite">
              <h2>Riprova la mossa</h2>
              {trialBusy ? (
                <p>Controllo la tua mossa…</p>
              ) : trialOutcome ? (
                <>
                  <p><strong>{trialOutcome}</strong></p>
                  {trialOutcome === "Non ancora" && (
                    <div className="analysis-trial-actions">
                      <Button onClick={() => resetTrialPosition()}>Ritenta</Button>
                      <Button variant="outline" onClick={showSolution}>Mostra soluzione</Button>
                    </div>
                  )}
                </>
              ) : (
                <p>Gioca la mossa dalla posizione precedente.</p>
              )}
              {trialOutcome !== null && (
                <Button variant="outline" onClick={returnToGame}>Torna alla partita</Button>
              )}
            </section>
          ) : (
          <>
          <div className="analysis-tabs" role="tablist">
            {(["moves", "summary"] as const).map((name) => (
              <Button
                key={name}
                role="tab"
                aria-selected={tab === name}
                onClick={() => setTab(name)}
              >
                {name === "moves" ? "Mosse" : "Riepilogo"}
              </Button>
            ))}
          </div>
          {tab === "moves" && (
            <div className="analysis-moves-tab">
              <MoveDetail
                review={currentReview}
                selected={selected}
                advanced={advanced}
                isFinished={isFinished}
                onRetry={() => selected >= 0 && startTrial(selected)}
                move={selectedMove}
                previousMove={selected >= 0 ? moves?.[selected - 1] : undefined}
                analysis={selectedMove ? analysis.analyses[plyKey(selected, selectedMove)] : undefined}
                elo={ANALYSIS_ELO}
                perspective={userColor === null
                  ? "neutral"
                  : selectedMove?.color === userColor
                    ? "user"
                    : "opponent"}
                onNext={() => setSelectedRaw((value) => Math.min((moves?.length ?? 1) - 1, value + 1))}
              />
              <AnalysisMoveList
                moves={moves ?? []}
                reviews={analysis.reviews}
                selected={selected}
                onSelect={setSelectedRaw}
              />
              <EvalChart
                data={series}
                selected={selected}
                onSelect={setSelectedRaw}
                whiteAccuracy={summary.w.accuracy}
                blackAccuracy={summary.b.accuracy}
                reviews={analysis.reviews}
              />
            </div>
          )}
          {tab === "summary" && (
            <SummaryPanel
              reviews={analysis.reviews}
              moves={moves ?? []}
              analyses={analysis.analyses}
              elo={ANALYSIS_ELO}
              whiteName={whiteName}
              blackName={blackName}
              whiteKnownElo={whiteName === "Tu" ? userKnownElo : eloFor(whiteName) ?? null}
              blackKnownElo={blackName === "Tu" ? userKnownElo : eloFor(blackName) ?? null}
              whiteAvatar={profileFor(whiteName)}
              blackAvatar={profileFor(blackName)}
              onStartReview={() => {
                setTab("moves");
                setSelectedRaw(0);
              }}
              onReturnToMoves={() => setTab("moves")}
              selected={selected}
            />
          )}
          {trialIndex === null && (
            <nav className="analysis-navigation" aria-label="Navigazione della partita">
              <Button variant="outline" className="analysis-nav-icon" onClick={() => setSelectedRaw(-1)} aria-label="Prima posizione"><SkipBack size={22} weight="fill" /></Button>
              <Button variant="outline" className="analysis-nav-icon" onClick={() => setSelectedRaw((value) => Math.max(-1, value - 1))} aria-label="Precedente"><CaretLeft size={22} weight="fill" /></Button>
              <Button
                variant="outline"
                className="analysis-nav-icon"
                onClick={() => setIsPlaying((value) => !value)}
                aria-label={isPlaying ? "Pausa" : "Play"}
              >{isPlaying ? <Pause size={22} weight="fill" /> : <Play size={22} weight="fill" />}</Button>
              <Button variant="outline" className="analysis-nav-icon" onClick={() => setSelectedRaw((value) => Math.min((moves?.length ?? 1) - 1, value + 1))} aria-label="Successiva"><CaretRight size={22} weight="fill" /></Button>
              <Button variant="outline" className="analysis-nav-icon" onClick={() => setSelectedRaw((moves?.length ?? 1) - 1)} aria-label="Ultima posizione"><SkipForward size={22} weight="fill" /></Button>
            </nav>
          )}
          </>
          )}
        </aside>
      </div>
      <Dialog open={settingsOpen} onOpenChange={setSettingsOpen}>
        <DialogContent className="analysis-settings-dialog">
          <DialogHeader>
            <DialogTitle>Impostazioni analisi</DialogTitle>
            <DialogDescription>Personalizza come leggere la partita analizzata.</DialogDescription>
          </DialogHeader>
          <div className="analysis-settings-options">
            <label className="settings-toggle">
              <span>Dettagli avanzati</span>
              <input
                type="checkbox"
                checked={advanced}
                onChange={(event) => setAdvanced(event.target.checked)}
              />
            </label>
            <label className="settings-toggle">
              <span>Freccia mossa migliore</span>
              <input
                type="checkbox"
                checked={arrows}
                onChange={(event) => setArrows(event.target.checked)}
              />
            </label>
            <label className="settings-toggle">
              <span>Icone sulla scacchiera</span>
              <input
                type="checkbox"
                checked={moveBadge}
                onChange={(event) => setMoveBadge(event.target.checked)}
              />
            </label>
          </div>
          <Link className="analysis-settings-link" href="/impostazioni">Apri tutte le impostazioni</Link>
        </DialogContent>
      </Dialog>
      <PromotionDialog
        request={trialPromotion}
        onChoose={(piece) => {
          if (trialPromotion) {
            playTrialMove(trialPromotion.from, trialPromotion.to, piece);
          }
        }}
        onClose={() => setTrialPromotion(null)}
      />
    </main>
  );
}
