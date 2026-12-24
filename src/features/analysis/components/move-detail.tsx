import type { MoveReview } from "@/lib/review";
import { RANK_INFO } from "@/lib/chess";
import { Button } from "@/components/ui/button";
import type { Move } from "chess.js";
import type { PlyAnalysis } from "@/lib/review";
import { buildMoveComment } from "../comments";
import { PERSONAS } from "@/features/instructor/personas";
import { InstructorAvatar } from "@/features/instructor";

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
  onNext,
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
  onNext: () => void;
}) {
  if (selected < 0) return <p>Posizione iniziale.</p>;
  if (!review) return <p>Analisi in corso</p>;
  const bestLine = analysis?.before[0];
  const evaluation = bestLine?.mate !== undefined
    ? bestLine.mate > 0 ? `Matto in ${bestLine.mate}` : `Subito matto in ${Math.abs(bestLine.mate)}`
    : bestLine?.cp !== undefined
      ? `${bestLine.cp >= 0 ? "+" : ""}${(bestLine.cp / 100).toFixed(2)} pedoni`
      : null;
  const coach = PERSONAS.find((persona) => persona.id === "marta")!;
  return (
    <div className="analysis-move-detail">
      <div className="analysis-move-comment">
        <InstructorAvatar persona={coach} />
        <div className="analysis-move-bubble">
          <strong>{move ? `${move.san} è ${RANK_INFO[review.rank].label.toLocaleLowerCase("it")}` : RANK_INFO[review.rank].label}</strong>
          {evaluation && <span className="analysis-move-evaluation">{evaluation}</span>}
          {move && <p>{buildMoveComment({ move, previousMove, analysis, rank: review.rank, elo, isUser })}</p>}
        </div>
      </div>
      {advanced && (
        <p>
          Valutazione giocata {(review.ep * 100).toFixed(1)}%; perdita {(review.loss * 100).toFixed(1)} punti percentuali.
        </p>
      )}
      <div className="analysis-move-actions">
        {review.bestSan && <Button variant="outline" onClick={() => undefined}>Migliore: {review.bestSan}</Button>}
        {isFinished && ["inaccuracy", "mistake", "miss", "blunder"].includes(review.rank) && (
          <Button variant="outline" onClick={onRetry}>Riprova</Button>
        )}
        <Button onClick={onNext}>Avanti</Button>
      </div>
    </div>
  );
}
