import type { MoveRank } from "@/lib/chess";
import { RANK_INFO } from "@/lib/chess";

const GLYPHS: Record<MoveRank, string> = {
  brilliant: "!",
  great: "!",
  best: "M",
  excellent: "+",
  good: "+",
  book: "=",
  tricky: "?",
  inaccuracy: "!",
  mistake: "!",
  miss: "x",
  blunder: "!!",
};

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
      {GLYPHS[rank]}
    </span>
  );
}
