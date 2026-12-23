import type { CSSProperties } from "react";
import type { ChessBot } from "../bots";

export function BotAvatar({ bot, className = "" }: { bot: ChessBot; className?: string }) {
  return (
    <div
      className={`bot-avatar bot-avatar--${bot.id} ${className}`}
      style={{ "--bot-hue": bot.avatarColor } as CSSProperties}
      aria-hidden="true"
    >
      <svg viewBox="0 0 48 48" role="presentation">
        <circle cx="24" cy="24" r="21" fill="currentColor" opacity="0.12" />
        <circle cx="24" cy="25" r="15" fill="oklch(0.93 0.055 85)" />
        {bot.id === "pino" ? (
          <>
            <path d="M12 15c3-8 21-8 24 0l-3 5H15Z" fill="oklch(0.55 0.12 var(--bot-hue))" />
            <path d="M33 11l6 3-8 3Z" fill="oklch(0.48 0.11 var(--bot-hue))" />
          </>
        ) : bot.id === "bea" ? (
          <path d="M30 11c8 2 9 9 4 12-1-5-5-7-10-8Z" fill="oklch(0.55 0.1 var(--bot-hue))" />
        ) : bot.id === "nico" ? (
          <path d="M13 17c3-9 9-10 14-8 3 1 5 4 7 8-7-3-14-3-21 0Z" fill="oklch(0.55 0.12 var(--bot-hue))" />
        ) : bot.id === "sara" ? (
          <path d="M12 22c0-9 5-13 12-13 8 0 12 5 12 14v11H12Z" fill="oklch(0.65 0.08 var(--bot-hue))" />
        ) : bot.id === "dario" ? (
          <>
            <path d="M13 18c2-7 7-10 11-10 6 0 10 3 11 10Z" fill="oklch(0.30 0.06 85)" />
            <path d="M16 29c2 6 14 6 16 0-2 8-14 8-16 0Z" fill="oklch(0.30 0.05 85)" />
          </>
        ) : bot.id === "elena" ? (
          <>
            <path d="M12 22c0-10 5-14 12-14 8 0 12 6 12 15v12H12Z" fill="oklch(0.58 0.08 var(--bot-hue))" />
            <g fill="none" stroke="oklch(0.25 0.02 90)" strokeWidth="1">
              <rect x="13.5" y="21" width="8" height="6" rx="2" /><rect x="26.5" y="21" width="8" height="6" rx="2" /><path d="M21.5 24h5" />
            </g>
          </>
        ) : bot.id === "teo" ? (
          <path d="M13 18c2-7 7-10 11-10 6 0 10 3 11 10-7-3-15-3-22 0Z" fill="oklch(0.30 0.06 230)" />
        ) : (
          <path d="M12 22c0-9 5-14 12-14 8 0 12 6 12 15v12H12Z" fill="oklch(0.76 0.025 345)" />
        )}
        <circle cx="18.5" cy="24" r="1.4" fill="oklch(0.25 0.02 90)" />
        <circle cx="29.5" cy="24" r="1.4" fill="oklch(0.25 0.02 90)" />
        <path d="M20 31c2.5 2 5.5 2 8 0" fill="none" stroke="oklch(0.25 0.02 90)" strokeWidth="1.6" strokeLinecap="round" />
      </svg>
    </div>
  );
}
