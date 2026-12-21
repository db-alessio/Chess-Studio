import { Clock, Crown } from "@/components/ui/phosphor-icons";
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
  clockMs,
  clockRunning,
}: {
  color: Color;
  isActive: boolean;
  isWinner: boolean;
  isGameOver: boolean;
  name: string;
  isThinking?: boolean;
  clockMs?: number;
  clockRunning?: boolean;
}) {
  function formatClock(ms: number): string {
    const totalTenths = Math.max(0, Math.ceil(ms / 100));
    const tenths = totalTenths % 10;
    const totalSeconds = Math.floor(totalTenths / 10);
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return ms < 10_000
      ? `${minutes}:${seconds.toString().padStart(2, "0")}.${tenths}`
      : `${minutes}:${seconds.toString().padStart(2, "0")}`;
  }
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
        {clockMs !== undefined && (
          <span
            className={`player-clock${clockRunning ? " player-clock--active" : ""}${clockMs < 10_000 ? " player-clock--alarm" : ""}`}
            aria-label={`${Math.ceil(clockMs / 1000)} secondi`}
          >
            <Clock size={18} weight="duotone" aria-hidden="true" />
            {formatClock(clockMs)}
          </span>
        )}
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
