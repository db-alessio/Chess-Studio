import { ELO_MAX, ELO_MIN } from "@/lib/chess";

export type InstructorTone = "warm" | "coach" | "strict";

export interface InstructorPersona {
  id: string;
  name: string;
  title: string;
  elo: number;
  eloMin: number;
  eloMax: number;
  carattere: string;
  tone: InstructorTone;
  hue: number;
  greeting: string;
  country: string;
  repertoire: {
    w: string[];
    b: string[];
  };
}

export const INSTRUCTOR_ELO_MIN = ELO_MIN;
export const INSTRUCTOR_ELO_MAX = ELO_MAX;
export const INSTRUCTOR_ELO_DEFAULT = 1200;

export const PERSONAS: InstructorPersona[] = [
  {
    id: "ada",
    name: "Coach Ada",
    title: "Coach chiara e incoraggiante",
    elo: 1200,
    eloMin: 600,
    eloMax: 2800,
    carattere: "Incoraggiante, chiara, adatta il dettaglio al tuo Elo",
    tone: "coach",
    hue: 185,
    country: "ITA",
    greeting: "Iniziamo: guardiamo ogni mossa con calma e troviamo il piano migliore.",
    repertoire: { w: ["london", "italian"], b: ["french", "caro-kann"] },
  },
];

export function getPersonaForElo(elo: number): InstructorPersona {
  const base = PERSONAS[0];
  if (!base) throw new Error("Coach Ada non è configurato");
  const repertoire = elo < 1200
    ? { w: ["london", "italian"], b: ["french", "caro-kann"] }
    : elo <= 1900
      ? { w: ["queens-gambit", "vienna"], b: ["caro-kann", "queens-gambit-declined"] }
      : { w: ["ruy-lopez", "english"], b: ["sicilian-najdorf", "kings-indian"] };
  return { ...base, elo: elo, repertoire };
}
