import { RANK_INFO, type MoveRank } from "@/lib/chess";
import type { MoveReview } from "@/lib/review";
import { summarizeGame } from "../summary";
import { MoveRankIcon } from "@/components/ui/move-rank-icon";

export function SummaryPanel({
  reviews,
  status,
}: {
  reviews: readonly (MoveReview | null)[];
  status: string;
}) {
  const summary = summarizeGame(reviews);
  return (
    <div className="analysis-summary">
      {status !== "done" && <p>Analisi in corso</p>}
      {(["w", "b"] as const).map((color) => (
        <section key={color}>
          <h3>{color === "w" ? "Bianco" : "Nero"}</h3>
          <p>Precisione (stima): {summary[color].accuracy === null ? "—" : `${summary[color].accuracy.toFixed(1)}%`}</p>
          {Object.entries(summary[color].counts).map(([rank, count]) => {
            if (count === 0) return null;
            const info = RANK_INFO[rank as MoveRank];
            return (
              <p key={rank}>
                <MoveRankIcon rank={rank as MoveRank} size={18} /> {info.label}: {count}
              </p>
            );
          })}
        </section>
      ))}
    </div>
  );
}
