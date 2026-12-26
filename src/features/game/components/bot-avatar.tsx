import { GameAvatar } from "@/components/game-avatar";
import type { ChessBot } from "../bots";

export function BotAvatar({ bot, className = "" }: { bot: ChessBot; className?: string }) {
  return <GameAvatar id={bot.id} className={`bot-avatar ${className}`} />;
}
