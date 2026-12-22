"use client";

import { useEffect, useState, type ReactNode } from "react";
import { Clock, Crown } from "@/components/ui/phosphor-icons";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { Color } from "@/lib/chess";
import { remainingFor, type ClockState } from "@/lib/clock";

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

function ClockDisplay({
  clock,
  color,
  running,
  onTimeout,
}: {
  clock: ClockState;
  color: Color;
  running: boolean;
  onTimeout: (color: Color) => void;
}) {
  const [now, setNow] = useState(() => performance.now());

  useEffect(() => {
    if (!running) {
      return;
    }
    const tick = () => {
      const nextNow = performance.now();
      setNow(nextNow);
      if (remainingFor(clock, color, nextNow) <= 0) onTimeout(color);
    };
    tick();
    const interval = window.setInterval(
      tick,
      remainingFor(clock, color, performance.now()) < 20_000 ? 100 : 250,
    );
    return () => window.clearInterval(interval);
  }, [clock, color, onTimeout, running]);

  const clockMs = remainingFor(clock, color, now);
  return (
    <span
      className={`player-clock${running ? " player-clock--active" : ""}${clockMs < 10_000 ? " player-clock--alarm" : ""}`}
      aria-label={`${Math.ceil(clockMs / 1000)} secondi`}
    >
      <Clock size={18} weight="duotone" aria-hidden="true" />
      {formatClock(clockMs)}
    </span>
  );
}

export function PlayerStrip({
  color,
  isActive,
  isWinner,
  isGameOver,
  name,
  avatar,
  isThinking = false,
  clock,
  clockRunning,
  onClockTimeout,
}: {
  color: Color;
  isActive: boolean;
  isWinner: boolean;
  isGameOver: boolean;
  name: string;
  avatar?: ReactNode;
  isThinking?: boolean;
  clock?: ClockState;
  clockRunning?: boolean;
  onClockTimeout?: (color: Color) => void;
}) {
  return (
    <div className={cn("player-strip", isActive && "player-strip--active")}>
      <div className={cn("player-avatar", color === "w" ? "player-avatar--white" : "player-avatar--black")}>
        {avatar ?? <Crown size={24} weight="duotone" aria-hidden="true" />}
      </div>
      <div className="player-details">
        <span className="player-name">{name}</span>
        <span className="player-color">{color === "w" ? "BIANCO" : "NERO"}</span>
      </div>
      <div className="player-turn">
        {clock && (
          <ClockDisplay
            clock={clock}
            color={color}
            running={clockRunning === true}
            onTimeout={onClockTimeout ?? (() => {})}
          />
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
