export type BotRankId =
  | "neofita"
  | "principiante"
  | "intermedio"
  | "avanzato"
  | "esperto"
  | "maestri";

export interface BotRank {
  id: BotRankId;
  label: string;
  range: string;
}

export const BOT_RANKS: readonly BotRank[] = [
  { id: "neofita", label: "Neofita", range: "≤799" },
  { id: "principiante", label: "Principiante", range: "800–1199" },
  { id: "intermedio", label: "Intermedio", range: "1200–1599" },
  { id: "avanzato", label: "Avanzato", range: "1600–1999" },
  { id: "esperto", label: "Esperto", range: "2000–2399" },
  { id: "maestri", label: "Maestri", range: "≥2400" },
];

export function botRankForElo(elo: number): BotRankId {
  if (elo <= 799) return "neofita";
  if (elo <= 1199) return "principiante";
  if (elo <= 1599) return "intermedio";
  if (elo <= 1999) return "avanzato";
  if (elo <= 2399) return "esperto";
  return "maestri";
}
