import type { MoveRank } from "@/lib/chess";
import { RANK_INFO } from "@/lib/chess";

export function MoveRankIcon({
  rank,
  size = 24,
  className,
}: {
  rank: MoveRank;
  size?: number;
  className?: string;
}) {
  const label = RANK_INFO[rank].label;
  return (
    <span
      className={`move-rank-icon move-rank-icon--${rank}${className ? ` ${className}` : ""}`}
      style={{ width: size, height: size, fontSize: size * 0.42 }}
      role="img"
      aria-label={label}
      title={label}
    >
      <svg
        viewBox="0 0 24 24"
        width="78%"
        height="78%"
        aria-hidden="true"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {rank === "brilliant" && (
          <>
            <path d="M8 5v8" /><path d="M8 17v.5" />
            <path d="M16 5v8" /><path d="M16 17v.5" />
          </>
        )}
        {rank === "great" && <><path d="M12 5v9" /><path d="M12 18v.5" /></>}
        {rank === "best" && <path d="M12 4.5l2.2 4.5 5 .7-3.6 3.5.9 5-4.5-2.4-4.5 2.4.9-5-3.6-3.5 5-.7z" fill="currentColor" stroke="none" />}
        {rank === "excellent" && <><path d="M5.5 12.5l4 4 9-9" /><path d="M9.5 16.5l-2-2" /></>}
        {rank === "good" && <path d="M5.5 12.5l4 4 9-9" />}
        {rank === "book" && <><path d="M3.5 6.5c3-.8 5.7.1 8.5 2.2v9c-2.8-2.1-5.5-3-8.5-2.2z" /><path d="M20.5 6.5c-3-.8-5.7.1-8.5 2.2v9c2.8-2.1 5.5-3 8.5-2.2z" /></>}
        {rank === "tricky" && <><path d="M7 5.5c0 3-2 3.7-2 6" /><path d="M5 16v.5" /><path d="M15.5 5.5c2.3.7 3.5 2.2 3.5 4.1 0 2.5-2.2 3.2-2.2 5.4" /><path d="M16.8 17v.5" /></>}
        {rank === "inaccuracy" && <><path d="M5.5 5.5c2.3.7 3.5 2.2 3.5 4.1 0 2.5-2.2 3.2-2.2 5.4" /><path d="M6.8 17v.5" /><path d="M15 13l4.5 4.5" /><path d="M19.5 13l-4.5 4.5" /></>}
        {rank === "mistake" && <><path d="M12 5.5c0 3-2 3.7-2 6" /><path d="M10 16v.5" /></>}
        {rank === "miss" && <><path d="M6 6l12 12" /><path d="M18 6L6 18" /></>}
        {rank === "blunder" && <><path d="M8 5v9" /><path d="M8 17v.5" /><path d="M16 5v9" /><path d="M16 17v.5" /></>}
      </svg>
    </span>
  );
}
