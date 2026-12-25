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
        ) : bot.avatar ? (
          <>
            {bot.avatar.hairStyle === "bald" ? null : bot.avatar.hairStyle === "bun" ? (
              <>
                <circle cx="24" cy="8" r="5" fill={bot.avatar.hairColor} />
                <path d="M12 22c0-10 5-14 12-14 8 0 12 6 12 15Z" fill={bot.avatar.hairColor} />
              </>
            ) : bot.avatar.hairStyle === "long" ? (
              <path d="M11 24c0-11 5-16 13-16 9 0 13 7 13 17v13H11Z" fill={bot.avatar.hairColor} />
            ) : bot.avatar.hairStyle === "braids" ? (
              <>
                <path d="M12 22c0-10 5-14 12-14 8 0 12 6 12 15Z" fill={bot.avatar.hairColor} />
                <path d="M13 20c-3 7-3 14-1 18M35 20c3 7 3 14 1 18" fill="none" stroke={bot.avatar.hairColor} strokeWidth="3" />
              </>
            ) : bot.avatar.hairStyle === "curly" ? (
              <path d="M12 20c0-8 5-12 12-12 8 0 12 5 12 13-3-4-6-5-9-6-5 4-10 5-15 5Z" fill={bot.avatar.hairColor} />
            ) : (
              <path d="M12 18c3-8 8-10 12-10 6 0 10 3 12 10-7-3-17-3-24 0Z" fill={bot.avatar.hairColor} />
            )}
            <circle cx="24" cy="25" r="15" fill={bot.avatar.skinTone} />
            {bot.avatar.hairStyle === "bald" ? null : bot.avatar.hairStyle === "bun" ? (
              <circle cx="24" cy="8" r="5" fill={bot.avatar.hairColor} />
            ) : bot.avatar.hairStyle === "long" ? (
              <path d="M11 24c0-11 5-16 13-16 9 0 13 7 13 17-7-4-19-4-26-1Z" fill={bot.avatar.hairColor} />
            ) : bot.avatar.hairStyle === "curly" ? (
              <path d="M12 20c0-8 5-12 12-12 8 0 12 5 12 13-3-4-6-5-9-6-5 4-10 5-15 5Z" fill={bot.avatar.hairColor} />
            ) : (
              <path d="M12 18c3-8 8-10 12-10 6 0 10 3 12 10-7-3-17-3-24 0Z" fill={bot.avatar.hairColor} />
            )}
            {bot.avatar.accessory === "glasses" ? (
              <g fill="none" stroke="#332821" strokeWidth="1.2"><rect x="13.5" y="21" width="8" height="6" rx="2" /><rect x="26.5" y="21" width="8" height="6" rx="2" /><path d="M21.5 24h5" /></g>
            ) : bot.avatar.accessory === "headband" ? (
              <path d="M12 18c8-4 16-4 24 0" fill="none" stroke={bot.avatar.hairColor} strokeWidth="3" />
            ) : bot.avatar.accessory === "earring" ? (
              <circle cx="36" cy="27" r="2" fill="#d9a441" />
            ) : bot.avatar.accessory === "beanie" ? (
              <path d="M12 17c2-8 7-11 12-11 6 0 11 3 12 11Z" fill="#65758a" />
            ) : bot.avatar.accessory === "hat" ? (
              <>
                <path d="M10 18c3-10 22-10 28 0Z" fill="#b5a27d" />
                <path d="M7 19h34" fill="none" stroke="#b5a27d" strokeWidth="4" strokeLinecap="round" />
              </>
            ) : null}
          </>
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
