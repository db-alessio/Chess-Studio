import { parsePgn, OPENINGS } from "@/lib/chess";
import { buildReviews, type PlyAnalysis } from "@/lib/review";
import { estimateChessStudioElo, type EloGame } from "@/features/game/evil";
import { gameAccuracy } from "@/features/analysis/accuracy";

export type ProgressFilter = "30" | "90" | "all";

export interface EloPoint {
  date: string;
  elo: number;
}

export function filterByDays<T extends { playedAt: string }>(
  rows: readonly T[],
  filter: ProgressFilter,
  now = new Date(),
): T[] {
  if (filter === "all") return [...rows];
  const days = filter === "30" ? 30 : 90;
  const cutoff = new Date(now);
  cutoff.setUTCDate(cutoff.getUTCDate() - days);
  return rows.filter((row) => new Date(row.playedAt).getTime() >= cutoff.getTime());
}

export function calculateEloTimeline(games: readonly EloGame[]): EloPoint[] {
  const valid = [...games]
    .filter((game) =>
      game.opponentElo >= 600
      && game.opponentElo <= 3150
      && Number.isFinite(game.opponentElo),
    )
    .sort((left, right) => left.playedAt.localeCompare(right.playedAt));
  const points: EloPoint[] = [];
  for (let index = 0; index < valid.length; index += 1) {
    const prefix = valid.slice(0, index + 1);
    points.push({
      date: valid[index].playedAt,
      elo: estimateChessStudioElo(prefix).elo,
    });
  }
  return points;
}

export interface PrecisionGame {
  pgn: string;
  userColor: "w" | "b";
  analyses: Record<string, PlyAnalysis>;
  playedAt: string;
}

export function calculatePrecisionTimeline(
  games: readonly PrecisionGame[],
): { date: string; precision: number }[] {
  return games.flatMap((game) => {
    const parsed = parsePgn(game.pgn);
    if (!parsed.ok) return [];
    const reviews = buildReviews(parsed.moves, game.analyses, 1500, null);
    const losses = reviews.flatMap((review, index) =>
      review && parsed.moves[index]?.color === game.userColor
        ? [Math.max(0, Math.min(1, review.loss))]
        : [],
    );
    if (losses.length === 0) return [];
    const precision = gameAccuracy(losses);
    if (precision === null) return [];
    return [{ date: game.playedAt.slice(0, 10), precision: Math.round(precision) }];
  });
}

export interface ColorRecord {
  playedAt: string;
  result: "1-0" | "0-1" | "1/2-1/2";
  userColor: "w" | "b";
}

export function calculateColorResults(games: readonly ColorRecord[]) {
  const w = { wins: 0, draws: 0, losses: 0 };
  const b = { wins: 0, draws: 0, losses: 0 };
  for (const game of games) {
    const target = game.userColor === "w" ? w : b;
    if (game.result === "1/2-1/2") target.draws += 1;
    else if (game.result === (game.userColor === "w" ? "1-0" : "0-1")) target.wins += 1;
    else target.losses += 1;
  }
  return { white: w, black: b };
}

export interface OpeningResult {
  name: string;
  played: number;
  wins: number;
  draws: number;
  losses: number;
}

export function calculateOpeningResults(
  games: readonly (ColorRecord & { pgn: string })[],
): OpeningResult[] {
  const totals = new Map<string, OpeningResult>();
  for (const game of games) {
    const parsed = parsePgn(game.pgn);
    let name = "Altre";
    if (parsed.ok) {
      const sans = parsed.moves.map((move) => move.san.replace(/[+#?!]/g, ""));
      const opening = OPENINGS.find((candidate) => {
        if (sans.length < 4) return false;
        return candidate.moves.slice(0, 4).every((move, index) => sans[index] === move);
      });
      if (opening) name = opening.name;
    }
    const current = totals.get(name) ?? { name, played: 0, wins: 0, draws: 0, losses: 0 };
    current.played += 1;
    if (game.result === "1/2-1/2") current.draws += 1;
    else if (game.result === (game.userColor === "w" ? "1-0" : "0-1")) current.wins += 1;
    else current.losses += 1;
    totals.set(name, current);
  }
  return [...totals.values()].sort((left, right) => right.played - left.played);
}
