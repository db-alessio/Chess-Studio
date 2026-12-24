export interface EloEstimatePoint {
  precision: number;
  elo: number;
}

export const ESTIMATED_ELO_POINTS: readonly EloEstimatePoint[] = [
  { elo: 600, precision: 50 },
  { elo: 1000, precision: 65 },
  { elo: 1400, precision: 75 },
  { elo: 1900, precision: 85 },
  { elo: 2400, precision: 92 },
  { elo: 2800, precision: 97 },
];

export function estimateExpectedPrecision(elo: number): number {
  if (!Number.isFinite(elo)) return Number.NaN;
  const value = Math.max(600, Math.min(2800, elo));
  if (value <= ESTIMATED_ELO_POINTS[0].elo) return ESTIMATED_ELO_POINTS[0].precision;
  for (let index = 1; index < ESTIMATED_ELO_POINTS.length; index += 1) {
    const previous = ESTIMATED_ELO_POINTS[index - 1];
    const current = ESTIMATED_ELO_POINTS[index];
    if (value <= current.elo) {
      const ratio = (value - previous.elo) / (current.elo - previous.elo);
      return previous.precision + ratio * (current.precision - previous.precision);
    }
  }
  return ESTIMATED_ELO_POINTS.at(-1)!.precision;
}

export function estimatePerformanceElo(
  knownElo: number | null | undefined,
  precision: number | null | undefined,
  nonBookMoves = 10,
): number | null {
  if (
    knownElo === null
    || knownElo === undefined
    || !Number.isFinite(knownElo)
    || precision === null
    || precision === undefined
    || !Number.isFinite(precision)
    || nonBookMoves < 10
  ) return null;

  const boundedPrecision = Math.max(0, Math.min(100, precision));
  const expectedPrecision = estimateExpectedPrecision(knownElo);
  const rawEstimate = knownElo + 15 * (boundedPrecision - expectedPrecision);
  const boundedEstimate = Math.max(knownElo - 400, Math.min(knownElo + 400, rawEstimate));
  return Math.round(boundedEstimate / 50) * 50;
}

export function estimateEloFromPrecision(precision: number): number {
  const value = Math.max(0, Math.min(100, precision));
  if (value <= ESTIMATED_ELO_POINTS[0].precision) return ESTIMATED_ELO_POINTS[0].elo;
  for (let index = 1; index < ESTIMATED_ELO_POINTS.length; index += 1) {
    const previous = ESTIMATED_ELO_POINTS[index - 1];
    const current = ESTIMATED_ELO_POINTS[index];
    if (value <= current.precision) {
      const ratio = (value - previous.precision) / (current.precision - previous.precision);
      return Math.round(previous.elo + ratio * (current.elo - previous.elo));
    }
  }
  return ESTIMATED_ELO_POINTS.at(-1)!.elo;
}
