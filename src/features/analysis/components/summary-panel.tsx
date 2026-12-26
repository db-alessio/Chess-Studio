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
  onReturnToMoves,
  selected,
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
  onReturnToMoves: () => void;
  selected: number;
}) {
  const summary = buildDetailedSummary({ moves, reviews, analyses, elo });
  const accuracy = (value: number | null) => value === null ? "—" : `${value.toFixed(1)}%`;
  const phaseRows = [
    ["Apertura", summary.w.phases.apertura, summary.b.phases.apertura],
    ["Mediogioco", summary.w.phases.mediogioco, summary.b.phases.mediogioco],
    ["Finale", summary.w.phases.finale, summary.b.phases.finale],
    ["Tattica", summary.w.tacticAccuracy, summary.b.tacticAccuracy],
    ["Strategia", summary.w.strategyAccuracy, summary.b.strategyAccuracy],
  ] as const;
  return (
    <div className="analysis-summary">
      <div className="analysis-summary-scroll">
        <div className="analysis-summary-players">
          {[
            { name: whiteName, avatar: whiteAvatar, data: summary.w, knownElo: whiteKnownElo },
            { name: blackName, avatar: blackAvatar, data: summary.b, knownElo: blackKnownElo },
          ].map((player, index) => (
            <section className="analysis-summary-player-card" key={`${player.name}-${index}`} aria-label={player.name}>
              <div className="analysis-summary-avatar">{player.avatar}</div>
              <div className="analysis-summary-player-main">
                <h2>{player.name}</h2>
                <strong className="analysis-summary-accuracy">{accuracy(player.data.accuracy)}</strong>
              </div>
              <p>Elo stimato: {estimatePerformanceElo(player.knownElo, player.data.accuracy, player.data.nonBookMoves) ?? "—"}</p>
            </section>
          ))}
        </div>

        <section className="analysis-summary-group" aria-labelledby="analysis-categories-heading">
          <h2 id="analysis-categories-heading" className="sr-only">Categorie delle mosse</h2>
          {RANKS.map((rank) => {
            const whiteCount = summary.w.counts[rank];
            const blackCount = summary.b.counts[rank];
            return (
              <div className="analysis-summary-row" key={rank}>
                <span className={`analysis-summary-count analysis-summary-count--rank-${rank}${whiteCount === 0 ? " is-zero" : ""}`}>{whiteCount}</span>
                <span className="analysis-summary-category"><MoveRankIcon rank={rank} size={18} /> {RANK_INFO[rank].label}</span>
                <span className={`analysis-summary-count analysis-summary-count--rank-${rank}${blackCount === 0 ? " is-zero" : ""}`}>{blackCount}</span>
              </div>
            );
          })}
        </section>

        <section className="analysis-summary-group" aria-labelledby="analysis-phases-heading">
          <h2 id="analysis-phases-heading" className="sr-only">Fasi, tattica e strategia</h2>
          {phaseRows.map(([label, whiteValue, blackValue]) => (
            <div className="analysis-summary-row" key={label}>
              <span className="analysis-summary-phase-count">{whiteValue === null ? "—" : `${whiteValue.toFixed(1)}%`}</span>
              <span className="analysis-summary-category">{label}</span>
              <span className="analysis-summary-phase-count">{blackValue === null ? "—" : `${blackValue.toFixed(1)}%`}</span>
            </div>
          ))}
        </section>
      </div>
      <Button className="analysis-start-review" onClick={selected < 0 ? onStartReview : onReturnToMoves}>
        {selected < 0 ? "Inizia revisione" : "Torna alla mossa"}
      </Button>
    </div>
  );
}
