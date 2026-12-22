"use client";

import type { EngineLine } from "@/lib/engine";
import type { Color } from "@/lib/chess";

export type EvalScore =
  | { kind: "cp"; value: number }
  | { kind: "mate"; value: number }
  | { kind: "draw" };

export function getWhitePerspectiveScore(
  line: EngineLine,
  sideToMove: Color,
): EvalScore {
  if (typeof line.mate === "number") {
    const signedMate = sideToMove === "w" ? line.mate : -line.mate;
    return { kind: "mate", value: signedMate };
  }
  if (typeof line.cp === "number") {
    const signedCp = sideToMove === "w" ? line.cp : -line.cp;
    return { kind: "cp", value: signedCp };
  }
  return { kind: "draw" };
}

export function formatStockfishScore(score: EvalScore | null): string {
  if (!score) return "";
  if (score.kind === "draw") return "Patta";
  if (score.kind === "mate") {
    if (score.value === 0) return "M1";
    return `${score.value > 0 ? "" : "-"}M${Math.abs(score.value)}`;
  }
  const pawns = score.value / 100;
  return `${pawns >= 0 ? "+" : ""}${pawns.toFixed(1)}`;
}

export function evalBarHeight(score: EvalScore | null): number {
  if (!score) return 50;
  if (score.kind === "draw") return 50;
  if (score.kind === "mate") return score.value > 0 ? 100 : score.value < 0 ? 0 : 50;
  const whiteCp = Math.max(-3000, Math.min(3000, score.value));
  return 50 + 50 * (2 / (1 + Math.exp(-whiteCp / 250)) - 1);
}

export function EvalBar({
  score,
  bottomColor,
  rotated,
}: {
  score: EvalScore | null;
  bottomColor?: Color;
  rotated?: boolean;
}) {
  const effectiveBottom = bottomColor ?? (rotated ? "b" : "w");
  const whitePercent = evalBarHeight(score);
  const blackPercent = 100 - whitePercent;
  const text = formatStockfishScore(score);
  const aria = text
    ? `Valutazione dal punto di vista del Bianco: ${text}`
    : "Valutazione non disponibile";

  return (
    <div
      className={`eval-bar${effectiveBottom === "b" ? " eval-bar--black-bottom" : " eval-bar--white-bottom"}`}
      role="meter"
      aria-label={aria}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(whitePercent)}
    >
      <div className="eval-bar-white" style={{ height: `${whitePercent}%` }} />
      <div className="eval-bar-black" style={{ height: `${blackPercent}%` }} />
      {text && (
        <span
          className={`eval-bar-value${score?.kind === "cp" && score.value < 0 || score?.kind === "mate" && score.value < 0 ? " eval-bar-value--light" : " eval-bar-value--dark"}`}
        >
          {text}
        </span>
      )}
    </div>
  );
}
