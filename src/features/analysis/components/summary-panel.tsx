import { RANK_INFO, type MoveRank } from "@/lib/chess";
import type { Move } from "chess.js";
import type { MoveReview, PlyAnalysis } from "@/lib/review";
import { buildDetailedSummary } from "../summary";
import { MoveRankIcon } from "@/components/ui/move-rank-icon";
import { estimatePerformanceElo } from "../estimated-elo";
import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";

const RANKS: readonly MoveRank[] = [
  "brilliant", "great", "best", "excellent", "good", "book",
  "tricky", "inaccuracy", "mistake", "miss", "blunder",
];

export function SummaryPanel({
  reviews,
  moves,
  analyses,
  elo,
  whiteName,
  blackName,
  whiteKnownElo,
  blackKnownElo,
  whiteAvatar,
  blackAvatar,
  onStartReview,
}: {
  reviews: readonly (MoveReview | null)[];
  moves: readonly Move[];
  analyses: Readonly<Record<string, PlyAnalysis>>;
  elo: number;
  whiteName: string;
  blackName: string;
  whiteKnownElo: number | null;
  blackKnownElo: number | null;
  whiteAvatar?: ReactNode;
  blackAvatar?: ReactNode;
  onStartReview: () => void;
}) {
  const summary = buildDetailedSummary({ moves, reviews, analyses, elo });
  return (
    <div className="analysis-summary">
      <table className="analysis-summary-table">
        <thead>
          <tr>
            <th>Categoria</th>
            <th><span className="analysis-summary-player-name">{whiteAvatar}<span>{whiteName}</span></span></th>
            <th><span className="analysis-summary-player-name">{blackAvatar}<span>{blackName}</span></span></th>
          </tr>
        </thead>
        <tbody>
          <tr className="analysis-summary-stats-row">
            <th>Precisione</th>
            <td>{summary.w.accuracy === null ? "—" : `${summary.w.accuracy.toFixed(1)}%`}</td>
            <td>{summary.b.accuracy === null ? "—" : `${summary.b.accuracy.toFixed(1)}%`}</td>
          </tr>
          <tr className="analysis-summary-stats-row">
            <th>Prestazione stimata</th>
            <td>{estimatePerformanceElo(whiteKnownElo, summary.w.accuracy, summary.w.nonBookMoves) ?? "—"}</td>
            <td>{estimatePerformanceElo(blackKnownElo, summary.b.accuracy, summary.b.nonBookMoves) ?? "—"}</td>
          </tr>
          {RANKS.map((rank) => (
            <tr key={rank}>
              <th><MoveRankIcon rank={rank} size={18} /> {RANK_INFO[rank].label}</th>
              <td>{summary.w.counts[rank]}</td>
              <td>{summary.b.counts[rank]}</td>
            </tr>
          ))}
          <tr><th><span aria-hidden="true">♙</span> Apertura</th><td>{summary.w.phases.apertura === null ? "—" : `${summary.w.phases.apertura.toFixed(1)}%`}</td><td>{summary.b.phases.apertura === null ? "—" : `${summary.b.phases.apertura.toFixed(1)}%`}</td></tr>
          <tr><th><span aria-hidden="true">♞</span> Mediogioco</th><td>{summary.w.phases.mediogioco === null ? "—" : `${summary.w.phases.mediogioco.toFixed(1)}%`}</td><td>{summary.b.phases.mediogioco === null ? "—" : `${summary.b.phases.mediogioco.toFixed(1)}%`}</td></tr>
          <tr><th><span aria-hidden="true">♔</span> Finale</th><td>{summary.w.phases.finale === null ? "—" : `${summary.w.phases.finale.toFixed(1)}%`}</td><td>{summary.b.phases.finale === null ? "—" : `${summary.b.phases.finale.toFixed(1)}%`}</td></tr>
          <tr><th><span aria-hidden="true">♞</span> Tattica</th><td>{summary.w.tacticAccuracy === null ? "—" : `${summary.w.tacticAccuracy.toFixed(1)}%`}</td><td>{summary.b.tacticAccuracy === null ? "—" : `${summary.b.tacticAccuracy.toFixed(1)}%`}</td></tr>
          <tr><th><span aria-hidden="true">♜</span> Strategia</th><td>{summary.w.strategyAccuracy === null ? "—" : `${summary.w.strategyAccuracy.toFixed(1)}%`}</td><td>{summary.b.strategyAccuracy === null ? "—" : `${summary.b.strategyAccuracy.toFixed(1)}%`}</td></tr>
        </tbody>
      </table>
      <Button className="analysis-start-review" onClick={onStartReview}>Inizia revisione</Button>
    </div>
  );
}
