import { Crown } from "@/components/ui/phosphor-icons";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { Color } from "@/lib/chess";

export function PlayerStrip({
  color,
  isActive,
  isWinner,
  isGameOver,
  name,
  isThinking = false,
}: {
  color: Color;
  isActive: boolean;
  isWinner: boolean;
  isGameOver: boolean;
  name: string;
  isThinking?: boolean;
}) {
  return (
    <div className={cn("player-strip", isActive && "player-strip--active")}>
      <div className={cn("player-avatar", color === "w" ? "player-avatar--white" : "player-avatar--black")}>
        <Crown size={24} weight="duotone" aria-hidden="true" />
      </div>
      <div className="player-details">
        <span className="player-name">{name}</span>
        <span className="player-color">{color === "w" ? "BIANCO" : "NERO"}</span>
      </div>
      <div className="player-turn">
        {isWinner ? (
          <Badge className="winner-badge">Vincitore</Badge>
        ) : isActive ? (
          <span className="active-turn"><span /> {isThinking ? "Sta pensando…" : "Tocca a lui"}</span>
        ) : isGameOver ? (
          <span className="finished-label">Partita terminata</span>
        ) : null}
      </div>
    </div>
  );
}
