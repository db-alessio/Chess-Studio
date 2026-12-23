import { ELO_MAX, ELO_MIN } from "@/lib/chess";

export type InstructorTone = "warm" | "coach" | "strict";

export interface InstructorPersona {
  id: string;
  name: string;
  title: string;
  elo: number;
  tone: InstructorTone;
  hue: number;
  greeting: string;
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
    id: "gino",
    name: "Nonno Gino",
    title: "Il veterano del parco",
    elo: 800,
    tone: "warm",
    hue: 70,
    greeting: "Siediti, giochiamo con calma. Ti dico io come va ogni mossa.",
    repertoire: { w: ["italian", "london"], b: ["petrov", "caro-kann"] },
  },
  {
    id: "marta",
    name: "Marta",
    title: "La maestra paziente",
    elo: 1200,
    tone: "warm",
    hue: 150,
    greeting: "Ciao! Ti seguo mossa per mossa, senza fretta.",
    repertoire: { w: ["ruy-lopez", "italian"], b: ["french", "caro-kann"] },
  },
  {
    id: "luca",
    name: "Luca",
    title: "Il capitano del circolo",
    elo: 1600,
    tone: "coach",
    hue: 230,
    greeting: "Iniziamo. Commento ogni mossa con precisione.",
    repertoire: { w: ["english", "queens-gambit"], b: ["two-knights", "kings-indian"] },
  },
  {
    id: "ilaria",
    name: "Ilaria",
    title: "Maestra FIDE",
    elo: 2000,
    tone: "coach",
    hue: 310,
    greeting: "Pronti. Non farò sconti sugli errori posizionali.",
    repertoire: { w: ["scotch", "london"], b: ["nimzo-indian", "berlin"] },
  },
  {
    id: "viktor",
    name: "Viktor",
    title: "Grande Maestro",
    elo: 2400,
    tone: "strict",
    hue: 20,
    greeting: "Muovi. Vedremo cosa sai fare.",
    repertoire: { w: ["ruy-lopez", "vienna"], b: ["sicilian-najdorf", "kings-indian"] },
  },
];

export function getPersonaForElo(elo: number): InstructorPersona {
  return PERSONAS.reduce((best, persona) =>
    Math.abs(persona.elo - elo) < Math.abs(best.elo - elo) ? persona : best,
  );
}
