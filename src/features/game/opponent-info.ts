import { CHESS_BOTS } from "./bots";
import { GRANDMASTER_BOTS } from "./grandmasters";

const COUNTRY_CODES: Record<string, string> = {
  pino: "ITA",
  bea: "ESP",
  nico: "FRA",
  sara: "NLD",
  dario: "ITA",
  elena: "DEU",
  teo: "IRL",
  vera: "POL",
  evil: "ITA",
  gino: "ITA",
  marta: "ITA",
  luca: "ITA",
  ilaria: "ITA",
  viktor: "BGR",
  "grandmaster:carlsen": "NOR",
  "grandmaster:kasparov": "RUS",
  "grandmaster:caruana": "USA",
  "grandmaster:nakamura": "USA",
  "grandmaster:fischer": "USA",
  "grandmaster:tal": "LVA",
};

export function countryFor(id: string): string | undefined {
  return COUNTRY_CODES[id];
}

export function opponentNameAndElo(params: {
  opponentKind: "bot" | "engine";
  selectedBotId: string;
  evilName: string;
  evilElo: number;
  grandmasterId: string | null;
  engineElo: number | "max";
  instructorName?: string;
  instructorElo?: number;
  mode: "bot" | "instructor";
}): { name: string; elo?: number } {
  if (params.mode === "instructor") {
    return { name: params.instructorName ?? "Istruttore", elo: params.instructorElo };
  }
  if (params.opponentKind === "engine") {
    return {
      name: params.engineElo === "max" ? "Stockfish (Massima)" : `Stockfish (${params.engineElo})`,
      ...(params.engineElo === "max" ? {} : { elo: params.engineElo }),
    };
  }
  if (params.selectedBotId === "evil") {
    return { name: params.evilName, elo: params.evilElo };
  }
  if (params.grandmasterId) {
    const grandmaster = GRANDMASTER_BOTS.find((bot) => bot.id === params.grandmasterId);
    return grandmaster
      ? { name: `Bot ${grandmaster.name}`, elo: grandmaster.elo }
      : { name: "Bot" };
  }
  const bot = CHESS_BOTS.find((item) => item.id === params.selectedBotId);
  return bot ? { name: bot.name, elo: bot.elo } : { name: "Bot" };
}
