import type { CSSProperties } from "react";
import type { GrandmasterBot } from "../grandmasters";

const PIECES: Record<GrandmasterBot["piece"], string> = {
  king: "♔",
  queen: "♕",
  rook: "♖",
  bishop: "♗",
  knight: "♘",
  pawn: "♙",
};

export function GrandmasterAvatar({ bot }: { bot: GrandmasterBot }) {
  return (
    <div
      className="grandmaster-avatar"
      style={{ "--grandmaster-hue": bot.color } as CSSProperties}
      aria-label={`Avatar ${bot.name}`}
    >
      <span aria-hidden="true">{PIECES[bot.piece]}</span>
    </div>
  );
}
