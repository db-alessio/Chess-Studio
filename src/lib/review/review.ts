import { Chess, type Move } from "chess.js";
import {
  LOSS_LIMITS,
  classifyMove,
  getRepertoireNote,
  isBookSequence,
  isSacrifice,
  isTrickyMove,
  moveToUci,
  scoreToExpectedPoints,
  uciToMove,
  type Opening,
} from "@/lib/chess";
import type { Analyser, EngineLine } from "@/lib/engine";
import type { MoveReview } from "./types";

export const ANALYSIS_DEPTH = 12;

export interface PlyAnalysis {
  /** Linee del motore nella posizione prima della mossa (dal punto di vista di chi muove). */
  before: EngineLine[];
  /** Linee nella posizione dopo la mossa (dal punto di vista dell'avversario). */
  after: EngineLine[];
  terminal: "checkmate" | "draw" | null;
}

export type TrialJudgement = "Ottimo" | "Buona alternativa" | "Non ancora";

export function judgeTrialMove({
  elo,
  bestLine,
  candidateUci,
  candidateAnalysis,
}: {
  elo: number;
  bestLine: EngineLine | undefined;
  candidateUci: string;
  candidateAnalysis: PlyAnalysis;
}): TrialJudgement {
  if (!bestLine) return "Non ancora";
  if (candidateUci === bestLine.move) return "Ottimo";

  const epBest = scoreToExpectedPoints(bestLine, elo);
  let epPlayed = epBest;
  if (candidateAnalysis.terminal === "checkmate") epPlayed = 1;
  else if (candidateAnalysis.terminal === "draw") epPlayed = 0.5;
  else if (candidateAnalysis.after[0]) {
    epPlayed = 1 - scoreToExpectedPoints(candidateAnalysis.after[0], elo);
  }

  const loss = Math.max(0, epBest - epPlayed);
  return loss <= LOSS_LIMITS.excellent
    ? "Buona alternativa"
    : "Non ancora";
}

export type ThreatArrow = {
  startSquare: string;
  endSquare: string;
};

export function deriveThreatArrow(
  analysis: PlyAnalysis | null,
  rank: MoveReview["rank"] | null,
  loss: number,
): ThreatArrow | null {
  if (!analysis || !rank || rank === "book") return null;
  const threshold =
    rank === "blunder" ? 0.2 : rank === "miss" ? 0.1 : rank === "mistake" ? 0.2 : 0;
  if (loss < threshold) return null;
  const move = analysis.after[0]?.move;
  const match = /^([a-h][1-8])([a-h][1-8])([qrbn])?$/.exec(move ?? "");
  return match
    ? { startSquare: match[1], endSquare: match[2] }
    : null;
}

/** Cache per FEN: conserva le promesse, così due richieste uguali condividono un'unica analisi. */
export type AnalysisCache = Map<string, Promise<EngineLine[]>>;

export const plyKey = (index: number, move: Move) => `${index}:${move.after}`;

export async function analysePly(
  engine: Analyser,
  move: Move,
  cache: AnalysisCache,
): Promise<PlyAnalysis> {
  const evaluate = (fen: string) => {
    let pending = cache.get(fen);
    if (!pending) {
      pending = engine.analyse(fen, { depth: ANALYSIS_DEPTH, multiPv: 2 });
      cache.set(fen, pending);
      pending.catch(() => cache.delete(fen));
    }
    return pending;
  };

  const afterGame = new Chess(move.after);
  const terminal = afterGame.isCheckmate() ? "checkmate" : afterGame.isDraw() ? "draw" : null;
  const [before, after] = await Promise.all([
    evaluate(move.before),
    terminal ? Promise.resolve([]) : evaluate(move.after),
  ]);
  return { before, after, terminal };
}

export interface ReviewContext {
  moves: readonly Move[];
  index: number;
  elo: number;
  repertoire: Opening | null;
  /** Revisione della semimossa precedente (dell'avversario), se già disponibile. */
  previous: MoveReview | null;
}

export function buildReview(ctx: ReviewContext, analysis: PlyAnalysis): MoveReview | null {
  const { moves, index, elo, repertoire, previous } = ctx;
  const move = moves[index];
  const best = analysis.before[0];
  if (!move || !best) return null;

  const second = analysis.before[1];
  const playedIsBest = best.move === moveToUci(move);
  const epBest = scoreToExpectedPoints(best, elo);
  const epSecond = second ? scoreToExpectedPoints(second, elo) : undefined;

  let epPlayed = epBest;
  if (analysis.terminal === "checkmate") epPlayed = 1;
  else if (analysis.terminal === "draw") epPlayed = 0.5;
  else if (!playedIsBest && analysis.after[0]) {
    epPlayed = 1 - scoreToExpectedPoints(analysis.after[0], elo);
  }

  const loss = Math.max(0, epBest - epPlayed);
  const bestMove = uciToMove(move.before, best.move);
  const sanMoves = moves.slice(0, index + 1).map((m) => m.san);
  const note = repertoire ? getRepertoireNote(repertoire, sanMoves) : null;

  // Le euristiche tattiche costano: si calcolano solo nelle fasce di perdita che le usano.
  const isSac = loss <= LOSS_LIMITS.excellent && isSacrifice(move, elo);
  const isTricky =
    loss > LOSS_LIMITS.excellent &&
    loss <= LOSS_LIMITS.inaccuracy &&
    isTrickyMove(move, moves[index - 1], bestMove, elo);

  const rank = classifyMove({
    epBest,
    epPlayed,
    epSecond,
    playedIsBest,
    isBook: isBookSequence(sanMoves) || note?.kind === "line",
    isSacrifice: isSac,
    isTricky,
    opponentLastLoss: previous?.loss ?? null,
  });

  return {
    ply: index,
    san: move.san,
    color: move.color,
    rank,
    bestSan: playedIsBest ? null : (bestMove?.san ?? null),
    ep: epPlayed,
    loss,
    repertoire: note,
  };
}

/** Revisioni di tutte le semimosse già analizzate, in ordine (null dove manca l'analisi). */
export function buildReviews(
  moves: readonly Move[],
  analyses: Readonly<Record<string, PlyAnalysis>>,
  elo: number,
  repertoire: Opening | null,
): (MoveReview | null)[] {
  const reviews: (MoveReview | null)[] = [];
  moves.forEach((move, index) => {
    const analysis = analyses[plyKey(index, move)];
    reviews.push(
      analysis
        ? buildReview(
            { moves, index, elo, repertoire, previous: reviews[index - 1] ?? null },
            analysis,
          )
        : null,
    );
  });
  return reviews;
}
