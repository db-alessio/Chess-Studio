import type { Move } from "chess.js";
import { Badge } from "@/components/ui/badge";
import { DotOutline } from "@/components/ui/phosphor-icons";
import { cn } from "@/lib/utils";

export function MoveList({ history }: { history: Move[] }) {
  const rows: { number: number; white: Move; black?: Move }[] = [];
  for (let index = 0; index < history.length; index += 2) {
    const white = history[index];
    if (white) {
      rows.push({ number: Math.floor(index / 2) + 1, white, black: history[index + 1] });
    }
  }

  const latestMove = history.at(-1);

  return (
    <>
      <div className="move-list-heading">
        <div>
          <p className="eyebrow">NOTAZIONE</p>
          <h2>Mosse</h2>
        </div>
        <Badge variant="secondary" className="move-count">
          {rows.length} {rows.length === 1 ? "mossa" : "mosse"}
        </Badge>
      </div>

      <div className="move-list" aria-label="Lista mosse">
        {rows.length === 0 ? (
          <div className="move-list-empty">
            <DotOutline className="empty-board-mark" size={28} weight="duotone" aria-hidden="true" />
            <p>La prima mossa è tutta vostra.</p>
          </div>
        ) : (
          <div className="move-list-table">
            {rows.map(({ number, white, black }) => (
              <div
                className={`move-row${latestMove === white || latestMove === black ? " move-row--current" : ""}`}
                key={number}
              >
                <span className="move-number">{number}.</span>
                <span className={cn("move-san", latestMove === white && "move-san--latest")}>
                  {white.san}
                </span>
                <span className={cn("move-san", latestMove === black && "move-san--latest")}>
                  {black?.san ?? "…"}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </>
  );
}
