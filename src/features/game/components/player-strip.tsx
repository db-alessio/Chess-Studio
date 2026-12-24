"use client";

import { useEffect, useState, type ReactNode } from "react";
import Image from "next/image";
import { Clock, Crown } from "@/components/ui/phosphor-icons";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { Color } from "@/lib/chess";
import type { CapturedPieces, CapturablePiece, MaterialSummary } from "@/lib/chess/material";
import { CountryFlag } from "./country-flag";
import { getCountryInfo } from "../opponent-info";

const PIECE_LABELS: Record<CapturablePiece, [string, string]> = {
  p: ["pedone", "pedoni"],
  n: ["cavallo", "cavalli"],
  b: ["alfiere", "alfieri"],
  r: ["torre", "torri"],
  q: ["donna", "donne"],
};

function CapturedPiecesDisplay({
  pieces,
  capturedColor,
}: {
  pieces: CapturedPieces;
  capturedColor: Color;
}) {
  const types: CapturablePiece[] = ["q", "r", "b", "n", "p"];
  return (
    <span className="player-captures" aria-label="Pezzi catturati">
      {types.map((type) => {
        const count = pieces[type];
        if (!count) return null;
        const [singular, plural] = PIECE_LABELS[type];
        return (
          <span
            className="player-captured-piece"
            key={type}
            role="img"
            aria-label={`${count} ${count === 1 ? singular : plural} catturat${count === 1 ? "o" : "i"}`}
          >
            <Image
              src={`/pieces/cburnett/${capturedColor}${type.toUpperCase()}.svg`}
              alt=""
              width={16}
              height={16}
              aria-hidden="true"
            />
            {count > 1 && <span aria-hidden="true">×{count}</span>}
          </span>
        );
      })}
    </span>
  );
}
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
  elo,
  countryCode,
  avatar,
  material,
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
  elo?: number;
  countryCode?: string;
  avatar?: ReactNode;
  material?: MaterialSummary;
  isThinking?: boolean;
  clock?: ClockState;
  clockRunning?: boolean;
  onClockTimeout?: (color: Color) => void;
}) {
  const capturedByPlayer = material?.captured[color] ?? {};
  const capturedColor: Color = color === "w" ? "b" : "w";
  const advantage = material
    ? color === "w"
      ? Math.max(0, material.advantage)
      : Math.max(0, -material.advantage)
    : 0;
  const countryName = getCountryInfo(countryCode)?.name;
  return (
    <div
      className={cn("player-strip", isActive && "player-strip--active")}
      aria-label={`${name}, giocatore ${color === "w" ? "bianco" : "nero"}${elo ? `, Elo ${elo}` : ""}${countryName ? `, ${countryName}` : ""}`}
    >
      <div className={cn(
        "player-avatar",
        avatar ? "player-avatar--custom" : color === "w" ? "player-avatar--white" : "player-avatar--black",
      )}>
        {avatar ?? <Crown size={24} weight="duotone" aria-hidden="true" />}
      </div>
      <div className="player-details">
        <div className="player-name-line">
          <span className="player-name">{name}</span>
          {elo !== undefined && <span className="player-elo">({elo})</span>}
          {countryCode && <CountryFlag countryCode={countryCode} />}
        </div>
        <span className="player-color visually-hidden">{color === "w" ? "BIANCO" : "NERO"}</span>
      </div>
      <div className="player-turn">
        {Object.keys(capturedByPlayer).length > 0 && (
          <CapturedPiecesDisplay pieces={capturedByPlayer} capturedColor={capturedColor} />
        )}
        {advantage > 0 && (
          <span className="player-material-advantage" aria-label={`Vantaggio di ${advantage} punti materiale`}>
            +{advantage}
          </span>
        )}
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
          <span className="active-turn"><span /> {isThinking ? "Sta pensando…" : name === "Tu" ? "Tocca a te" : "Tocca a lui"}</span>
        ) : isGameOver ? (
          <span className="finished-label">Partita terminata</span>
        ) : null}
      </div>
    </div>
  );
}
