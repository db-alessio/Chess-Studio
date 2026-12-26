import type { CSSProperties } from "react";
import type { SpecialBot } from "../special-bots";

export function SpecialBotAvatar({ bot }: { bot: SpecialBot }) {
  return (
    <div
      className={`bot-avatar bot-avatar--special-${bot.id}`}
      style={{ "--bot-hue": bot.avatarColor } as CSSProperties}
      aria-label={`Avatar di ${bot.name}`}
    >
      <svg viewBox="0 0 48 48" role="presentation">
        <circle cx="24" cy="24" r="21" fill="currentColor" opacity="0.12" />
        {bot.id === "alien" ? (
          <>
            <ellipse cx="24" cy="23" rx="12" ry="15" fill="oklch(0.78 0.15 145)" />
            <circle cx="19" cy="22" r="3" fill="#151515" />
            <circle cx="29" cy="22" r="3" fill="#151515" />
            <path d="M20 31c2 2 6 2 8 0" fill="none" stroke="#151515" strokeWidth="1.5" />
          </>
        ) : bot.id === "wall" ? (
          <>
            <circle cx="24" cy="24" r="15" fill="oklch(0.82 0.08 220)" />
            <path d="M9 29h30M12 23h24M15 17h18" fill="none" stroke="oklch(0.48 0.10 220)" strokeWidth="4" />
          </>
        ) : bot.id === "kamikaze" ? (
          <>
            <circle cx="24" cy="24" r="15" fill="oklch(0.78 0.16 25)" />
            <path d="M24 8l4 12 12 4-12 4-4 12-4-12-12-4 12-4Z" fill="oklch(0.62 0.20 20)" />
          </>
        ) : bot.id === "exchanger" ? (
          <>
            <circle cx="24" cy="24" r="15" fill="oklch(0.82 0.08 40)" />
            <path d="M11 24h26M16 19l-5 5 5 5M32 19l5 5-5 5" fill="none" stroke="oklch(0.35 0.08 40)" strokeWidth="3" />
          </>
        ) : (
          <>
            <circle cx="24" cy="24" r="15" fill="oklch(0.82 0.06 345)" />
            <path d="M12 16c3-8 21-8 24 0Z" fill="#b52d38" />
            <path d="M24 10v9M18 15h12" fill="none" stroke="#f1f1f1" strokeWidth="2" />
          </>
        )}
      </svg>
    </div>
  );
}
