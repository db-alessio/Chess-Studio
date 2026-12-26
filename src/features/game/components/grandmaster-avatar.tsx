import { GameAvatar } from "@/components/game-avatar";
import type { GrandmasterBot } from "../grandmasters";

export function GrandmasterAvatar({ bot }: { bot: GrandmasterBot }) {
  return <GameAvatar id={bot.id} className="grandmaster-avatar" />;
}
