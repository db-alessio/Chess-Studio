export interface EloEstimatePoint {
  precision: number;
  elo: number;
}

export const ESTIMATED_ELO_POINTS: readonly EloEstimatePoint[] = [
  { precision: 50, elo: 600 },
  { precision: 65, elo: 1000 },
  { precision: 75, elo: 1400 },
  { precision: 85, elo: 1900 },
  { precision: 92, elo: 2400 },
  { precision: 97, elo: 2800 },
];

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
