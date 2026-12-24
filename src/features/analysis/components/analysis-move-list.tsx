import type { Move } from "chess.js";
import { RANK_INFO, type MoveRank } from "@/lib/chess";
import type { MoveReview } from "@/lib/review";
import { MoveRankIcon } from "@/components/ui/move-rank-icon";

const PIECE_SYMBOLS: Record<Move["piece"], string> = {
  p: "♟",
  n: "♞",
  b: "♝",
  r: "♜",
  q: "♛",
  k: "♚",
};

export function AnalysisMoveList({
  reviews,
  moves,
  selected,
  onSelect,
}: {
  reviews: readonly (MoveReview | null)[];
  moves: readonly Move[];
  selected: number;
  onSelect: (index: number) => void;
}) {
  const rows: { number: number; whiteIndex?: number; blackIndex?: number }[] = [];
  moves.forEach((_move, index) => {
    const rowIndex = Math.floor(index / 2);
    const row = rows[rowIndex] ?? { number: rowIndex + 1 };
    if (index % 2 === 0) row.whiteIndex = index;
    else row.blackIndex = index;
    rows[rowIndex] = row;
  });
  return (
    <div className="analysis-move-list" aria-label="Lista mosse analizzate">
      {rows.map((row) => (
        <div className="analysis-move-row" key={row.number}>
          <span>{row.number}.</span>
          {[row.whiteIndex, row.blackIndex].map((index) => {
            if (index === undefined) return null;
            const move = moves[index];
            const review = reviews[index];
            if (!move) return null;
            if (!review) {
              return (
                <button type="button" key={index} onClick={() => onSelect(index)}>
                  {move.san} <span aria-label="Analisi in corso">…</span>
                </button>
              );
            }
            const info = RANK_INFO[review.rank as MoveRank];
            return (
              <button
                type="button"
                key={review.ply}
                aria-current={selected === review.ply ? "true" : undefined}
                title={info.label}
                aria-label={`${review.ply + 1}. ${review.san}, ${info.label}`}
                onClick={() => onSelect(review.ply)}
              >
                <span aria-hidden="true" className={`analysis-piece analysis-piece--${move.color}`}>{PIECE_SYMBOLS[move.piece]}</span>
                {["inaccuracy", "mistake", "miss", "blunder", "tricky"].includes(review.rank) && (
                  <MoveRankIcon rank={review.rank} size={16} />
                )}
                <span>{review.san}</span>
              </button>
            );
          })}
        </div>
      ))}
    </div>
  );
}
