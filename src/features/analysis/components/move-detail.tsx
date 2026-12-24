import type { MoveReview } from "@/lib/review";
import { RANK_INFO } from "@/lib/chess";
import { MoveRankIcon } from "@/components/ui/move-rank-icon";
import { Button } from "@/components/ui/button";
import type { Move } from "chess.js";
import type { PlyAnalysis } from "@/lib/review";
import { buildMoveComment } from "../comments";

export function MoveDetail({
  review,
  selected,
  advanced,
  isFinished,
  onRetry,
  move,
  previousMove,
  analysis,
  elo,
  isUser,
}: {
  review: MoveReview | null;
  selected: number;
  advanced: boolean;
  isFinished: boolean;
  onRetry: () => void;
  move?: Move;
  previousMove?: Move;
  analysis?: PlyAnalysis;
  elo: number;
  isUser: boolean;
}) {
  if (selected < 0) return <p>Posizione iniziale.</p>;
  if (!review) return <p>Analisi in corso</p>;
  return (
    <div className="analysis-move-detail">
      <div className="analysis-move-comment">
        <MoveRankIcon rank={review.rank} size={22} />
        <div>
          <strong>{RANK_INFO[review.rank].label}</strong>
          {move && <p>{buildMoveComment({ move, previousMove, analysis, rank: review.rank, elo, isUser })}</p>}
        </div>
      </div>
      <p>{review.san}</p>
      {review.bestSan && <p>La migliore era {review.bestSan}</p>}
      {advanced && (
        <p>
          Valutazione {(review.ep * 100).toFixed(1)}%; perdita {(review.loss * 100).toFixed(1)} punti percentuali.
        </p>
      )}
      {isFinished && ["inaccuracy", "mistake", "miss", "blunder"].includes(review.rank) && (
        <Button onClick={onRetry}>Riprova</Button>
      )}
    </div>
  );
}
