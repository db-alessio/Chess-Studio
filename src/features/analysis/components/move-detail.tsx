import type { MoveReview } from "@/lib/review";
import { RANK_INFO } from "@/lib/chess";
import { MoveRankIcon } from "@/components/ui/move-rank-icon";

export function MoveDetail({
  review,
  selected,
  advanced,
}: {
  review: MoveReview | null;
  selected: number;
  advanced: boolean;
}) {
  if (selected < 0) return <p>Posizione iniziale.</p>;
  if (!review) return <p>Analisi in corso</p>;
  return (
    <div className="analysis-move-detail">
      <p><MoveRankIcon rank={review.rank} size={20} /> {review.san} {RANK_INFO[review.rank].label}</p>
      {review.bestSan && <p>La migliore era {review.bestSan}</p>}
      {advanced && (
        <p>
          Valutazione {(review.ep * 100).toFixed(1)}%; perdita {(review.loss * 100).toFixed(1)} punti percentuali.
        </p>
      )}
    </div>
  );
}
