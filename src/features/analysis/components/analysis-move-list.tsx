import type { Move } from "chess.js";
import { RANK_INFO, type MoveRank } from "@/lib/chess";
import type { MoveReview } from "@/lib/review";
import { MoveRankIcon } from "@/components/ui/move-rank-icon";
import { useEffect, useRef } from "react";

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
  const listRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (selected < 0) return;
    const selectedRow = listRef.current?.querySelector<HTMLElement>('[aria-current="true"]');
    if (!selectedRow) return;
    const pageX = window.scrollX;
    const pageY = window.scrollY;
    selectedRow.scrollIntoView({ block: "nearest", inline: "nearest" });
    if (window.scrollX !== pageX || window.scrollY !== pageY) {
      window.scrollTo(pageX, pageY);
    }
  }, [selected]);
  const rows: { number: number; whiteIndex?: number; blackIndex?: number }[] = [];
  moves.forEach((_move, index) => {
    const rowIndex = Math.floor(index / 2);
    const row = rows[rowIndex] ?? { number: rowIndex + 1 };
    if (index % 2 === 0) row.whiteIndex = index;
    else row.blackIndex = index;
    rows[rowIndex] = row;
  });
  return (
    <div ref={listRef} className="analysis-move-list" aria-label="Lista mosse analizzate">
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
                <MoveRankIcon rank={review.rank} size={16} />
                <span>{review.san}</span>
              </button>
            );
          })}
        </div>
      ))}
    </div>
  );
}
