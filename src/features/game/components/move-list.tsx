import type { Move } from "chess.js";
import { Badge } from "@/components/ui/badge";
import { DotOutline } from "@/components/ui/phosphor-icons";
import { cn } from "@/lib/utils";
import type { MoveReview } from "@/features/instructor";
import { RANK_INFO } from "@/lib/chess";
import { MoveRankIcon } from "@/components/ui/move-rank-icon";

export function MoveList({
  history,
  reviews,
  showHeading = true,
}: {
  history: Move[];
  reviews?: (MoveReview | null)[];
  showHeading?: boolean;
}) {
  const rows: { number: number; white: Move; whiteIndex: number; black?: Move; blackIndex?: number }[] = [];
  for (let index = 0; index < history.length; index += 2) {
    const white = history[index];
    if (white) {
      rows.push({
        number: Math.floor(index / 2) + 1,
        white,
        whiteIndex: index,
        black: history[index + 1],
        blackIndex: history[index + 1] ? index + 1 : undefined,
      });
    }
  }

  const latestMove = history.at(-1);

  return (
    <>
      {showHeading && <div className="move-list-heading">
        <div>
          <p className="eyebrow">NOTAZIONE</p>
          <h2>Mosse</h2>
        </div>
        <Badge variant="secondary" className="move-count">
          {rows.length} {rows.length === 1 ? "mossa" : "mosse"}
        </Badge>
      </div>}

      <div className="move-list" aria-label="Lista mosse">
        {rows.length === 0 ? (
          <div className="move-list-empty">
            <DotOutline className="empty-board-mark" size={28} weight="duotone" aria-hidden="true" />
            <p>La prima mossa è tutta vostra.</p>
          </div>
        ) : (
          <div className="move-list-table">
            {rows.map(({ number, white, whiteIndex, black, blackIndex }) => (
              <div
                className={`move-row${latestMove === white || latestMove === black ? " move-row--current" : ""}`}
                key={number}
              >
                <span className="move-number">{number}.</span>
                <span className={cn("move-san", latestMove === white && "move-san--latest")}>
                  {white.san}
                  {reviews?.[whiteIndex] && (
                    <span
                      className="move-review-symbol"
                      aria-label={RANK_INFO[reviews[whiteIndex]!.rank].label}
                      title={RANK_INFO[reviews[whiteIndex]!.rank].label}
                    >
                      <MoveRankIcon rank={reviews[whiteIndex]!.rank} size={18} />
                    </span>
                  )}
                </span>
                <span className={cn("move-san", latestMove === black && "move-san--latest")}>
                  {black?.san ?? "…"}
                  {blackIndex !== undefined && reviews?.[blackIndex] && (
                    <span
                      className="move-review-symbol"
                      aria-label={RANK_INFO[reviews[blackIndex]!.rank].label}
                      title={RANK_INFO[reviews[blackIndex]!.rank].label}
                    >
                      <MoveRankIcon rank={reviews[blackIndex]!.rank} size={18} />
                    </span>
                  )}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </>
  );
}
