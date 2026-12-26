export type BotRankId =
  | "neofita"
  | "principiante"
  | "intermedio"
  | "avanzato"
  | "esperto"
  | "maestri"
  | "gran-maestri";

export interface BotRank {
  id: BotRankId;
  label: string;
  range: string;
}

export const BOT_RANKS: readonly BotRank[] = [
  { id: "neofita", label: "Neofita", range: "≤699" },
  { id: "principiante", label: "Principiante", range: "700–1199" },
  { id: "intermedio", label: "Intermedio", range: "1200–1599" },
  { id: "avanzato", label: "Avanzato", range: "1600–1999" },
  { id: "esperto", label: "Esperto", range: "2000–2399" },
  { id: "maestri", label: "Maestri", range: "2400–2799" },
  { id: "gran-maestri", label: "Gran Maestri", range: "≥2800" },
];

export function botRankForElo(elo: number): BotRankId {
  if (elo <= 699) return "neofita";
  if (elo <= 1199) return "principiante";
  if (elo <= 1599) return "intermedio";
  if (elo <= 1999) return "avanzato";
  if (elo <= 2399) return "esperto";
  if (elo <= 2799) return "maestri";
  return "gran-maestri";
}
