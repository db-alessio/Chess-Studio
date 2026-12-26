import { CHESS_BOTS } from "./bots";
import { GRANDMASTER_BOTS } from "./grandmasters";

const COUNTRY_CODES: Record<string, string> = {
  amara: "NGA",
  diego: "MEX",
  yuki: "JPN",
  priya: "IND",
  pino: "ITA",
  lucas: "BRA",
  fatima: "MAR",
  bea: "ESP",
  nico: "FRA",
  noah: "AUS",
  sara: "NLD",
  mei: "CHN",
  mateo: "ARG",
  dario: "ITA",
  thabo: "ZAF",
  leila: "IRN",
  elena: "DEU",
  minh: "VNM",
  omar: "EGY",
  teo: "IRL",
  liam: "CAN",
  temur: "UZB",
  vera: "POL",
  evil: "ITA",
  gino: "ITA",
  marta: "COL",
  luca: "USA",
  ilaria: "KAZ",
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

const COUNTRY_INFO: Record<string, { alpha2: string; name: string }> = {
  NGA: { alpha2: "ng", name: "Nigeria" },
  COL: { alpha2: "co", name: "Colombia" },
  KAZ: { alpha2: "kz", name: "Kazakhstan" },
  MEX: { alpha2: "mx", name: "Messico" },
  JPN: { alpha2: "jp", name: "Giappone" },
  IND: { alpha2: "in", name: "India" },
  BRA: { alpha2: "br", name: "Brasile" },
  MAR: { alpha2: "ma", name: "Marocco" },
  AUS: { alpha2: "au", name: "Australia" },
  CHN: { alpha2: "cn", name: "Cina" },
  ARG: { alpha2: "ar", name: "Argentina" },
  ZAF: { alpha2: "za", name: "Sudafrica" },
  IRN: { alpha2: "ir", name: "Iran" },
  VNM: { alpha2: "vn", name: "Vietnam" },
  EGY: { alpha2: "eg", name: "Egitto" },
  CAN: { alpha2: "ca", name: "Canada" },
  UZB: { alpha2: "uz", name: "Uzbekistan" },
  ITA: { alpha2: "it", name: "Italia" },
  ESP: { alpha2: "es", name: "Spagna" },
  FRA: { alpha2: "fr", name: "Francia" },
  NLD: { alpha2: "nl", name: "Paesi Bassi" },
  DEU: { alpha2: "de", name: "Germania" },
  IRL: { alpha2: "ie", name: "Irlanda" },
  POL: { alpha2: "pl", name: "Polonia" },
  BGR: { alpha2: "bg", name: "Bulgaria" },
  NOR: { alpha2: "no", name: "Norvegia" },
  RUS: { alpha2: "ru", name: "Russia" },
  USA: { alpha2: "us", name: "Stati Uniti" },
  LVA: { alpha2: "lv", name: "Lettonia" },
};

export function getCountryInfo(countryCode?: string): { alpha2: string; name: string } | null {
  if (!countryCode) return null;
  const normalized = countryCode.trim().toUpperCase();
  if (/^[A-Z]{2}$/.test(normalized)) {
    return Object.values(COUNTRY_INFO).find((country) => country.alpha2.toUpperCase() === normalized) ?? null;
  }
  return /^[A-Z]{3}$/.test(normalized) ? COUNTRY_INFO[normalized] ?? null : null;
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
  mode: "bot" | "instructor" | "local";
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
