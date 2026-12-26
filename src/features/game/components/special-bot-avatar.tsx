import { GameAvatar } from "@/components/game-avatar";
import type { SpecialBot } from "../special-bots";

export function SpecialBotAvatar({ bot }: { bot: SpecialBot }) {
  const id = bot.id === "wall"
    ? "muro"
    : bot.id === "exchanger"
      ? "cambista"
      : bot.id === "fog"
        ? "nebbia"
        : bot.id;
  return <GameAvatar id={id} className="bot-avatar" />;
}
