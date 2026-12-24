/**
 * Formula ispirata alla stima pubblica di Lichess:
 * 103.1668 * exp(-0.04354 * diff) - 3.1669,
 * dove diff è la perdita in punti percentuali.
 * L'interfaccia la presenta come stima propria e non come dato di chess.com o Lichess.
 */
export function moveAccuracy(lossEp: number): number {
  const loss = Math.max(0, Math.min(1, lossEp));
  if (loss === 0) return 100;
  const diff = loss * 100;
  const value = 103.1668 * Math.exp(-0.04354 * diff) - 3.1669;
  return Math.max(0, Math.min(100, value));
}

export function isAccuracyMoveEligible(
  rank: string,
  expectedPointsBefore: number | null | undefined,
): boolean {
  if (rank === "book") return false;
  if (expectedPointsBefore === null || expectedPointsBefore === undefined) return true;
  if (!Number.isFinite(expectedPointsBefore)) return false;
  return expectedPointsBefore <= 0.95 && expectedPointsBefore >= 0.05;
}

export function gameAccuracy(losses: readonly number[]): number | null {
  if (losses.length === 0) return null;
  const accuracies = losses.map(moveAccuracy);
  return accuracies.reduce((sum, accuracy) => sum + accuracy, 0) / accuracies.length;
}
