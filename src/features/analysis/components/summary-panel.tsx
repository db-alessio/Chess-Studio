import { RANK_INFO, type MoveRank } from "@/lib/chess";
import type { Move } from "chess.js";
import type { MoveReview, PlyAnalysis } from "@/lib/review";
import { buildDetailedSummary } from "../summary";
import { MoveRankIcon } from "@/components/ui/move-rank-icon";
import { estimatePerformanceElo } from "../estimated-elo";

const RANKS: readonly MoveRank[] = [
  "brilliant", "great", "best", "excellent", "good", "book",
  "tricky", "inaccuracy", "mistake", "miss", "blunder",
];

export function SummaryPanel({
  reviews,
  status,
  moves,
  analyses,
  elo,
  whiteName,
  blackName,
  whiteKnownElo,
  blackKnownElo,
}: {
  reviews: readonly (MoveReview | null)[];
  status: string;
  moves: readonly Move[];
  analyses: Readonly<Record<string, PlyAnalysis>>;
  elo: number;
  whiteName: string;
  blackName: string;
  whiteKnownElo: number | null;
  blackKnownElo: number | null;
}) {
  const summary = buildDetailedSummary({ moves, reviews, analyses, elo });
  return (
    <div className="analysis-summary">
      {status !== "done" && <p>Analisi in corso</p>}
      {(["w", "b"] as const).map((color) => (
        <section className="analysis-summary-player" key={color}>
          <h3>{color === "w" ? whiteName : blackName}</h3>
          <div className="analysis-summary-stats">
            <div>
              <span>Precisione</span>
              <strong>{summary[color].accuracy === null ? "—" : `${summary[color].accuracy.toFixed(1)}%`}</strong>
            </div>
            <div title={summary[color].nonBookMoves < 10 ? "Stima su una sola partita" : undefined}>
              <span>Prestazione stimata</span>
              <strong>
                {estimatePerformanceElo(
                  color === "w" ? whiteKnownElo : blackKnownElo,
                  summary[color].accuracy,
                  summary[color].nonBookMoves,
                ) ?? "—"}
              </strong>
            </div>
          </div>

          <table className="analysis-rank-table">
            <tbody>
              {RANKS.map((rank) => (
                <tr key={rank} className={summary[color].counts[rank] === 0 ? "analysis-rank-row--zero" : undefined}>
                  <th><MoveRankIcon rank={rank} size={18} /> {RANK_INFO[rank].label}</th>
                  <td>{summary[color].counts[rank]}</td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="analysis-phase-table">
            <div><span aria-hidden="true">♙</span><span>Apertura</span><strong>{summary[color].phases.apertura === null ? "—" : `${summary[color].phases.apertura.toFixed(1)}%`}</strong></div>
            <div><span aria-hidden="true">♞</span><span>Mediogioco</span><strong>{summary[color].phases.mediogioco === null ? "—" : `${summary[color].phases.mediogioco.toFixed(1)}%`}</strong></div>
            <div><span aria-hidden="true">♔</span><span>Finale</span><strong>{summary[color].phases.finale === null ? "—" : `${summary[color].phases.finale.toFixed(1)}%`}</strong></div>
            <div><span aria-hidden="true">♞</span><span>Tattica</span><strong>{summary[color].tacticAccuracy === null ? "—" : `${summary[color].tacticAccuracy.toFixed(1)}%`}</strong></div>
            <div><span aria-hidden="true">♜</span><span>Strategia</span><strong>{summary[color].strategyAccuracy === null ? "—" : `${summary[color].strategyAccuracy.toFixed(1)}%`}</strong></div>
          </div>
        </section>
      ))}
      <nav className="analysis-study-links" aria-label="Collegamenti allo studio">
        <a href="/studia/aperture">Aperture</a>
        <a href="/studia/mediogioco">Mediogioco</a>
        <a href="/studia/finali">Finali</a>
        <a href="/studia/tattiche">Tattiche</a>
      </nav>
    </div>
  );
}
