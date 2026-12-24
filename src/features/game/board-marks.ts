export type SquareMarks = ReadonlySet<string>;

/** BOARD_ARROW_COLOR rimane allineato a --board-arrow in globals.css. */
export const BOARD_ARROW_COLOR = "#ffaa00";
export const BOARD_BEST_MOVE_COLOR = "var(--success)";

/**
 * Aggiunge la casella se manca, la toglie se c'è.
 * Restituisce un nuovo Set senza mutare quello ricevuto.
 */
export function toggleSquareMark(marks: SquareMarks, square: string): SquareMarks {
  const next = new Set(marks);
  if (next.has(square)) {
    next.delete(square);
  } else {
    next.add(square);
  }
  return next;
}
