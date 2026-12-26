import type { ReactNode } from "react";

export function GameAvatar({
  id,
  size = 48,
  badge,
  className = "",
}: {
  id: string;
  size?: number;
  badge?: ReactNode;
  className?: string;
}) {
  return (
    <span
      className={`game-avatar ${className}`}
      style={{ width: size, height: size }}
      aria-label={`Avatar ${id}`}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={`/avatars/${id}.svg`} alt="" width={size} height={size} />
      {badge && <span className="game-avatar-badge" aria-hidden="true">{badge}</span>}
    </span>
  );
}
