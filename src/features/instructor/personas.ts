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
    eloMin: 600,
    eloMax: 900,
    carattere: "Affettuoso, parole semplici, proverbi",
    tone: "warm",
    hue: 70,
    greeting: "Siediti, giochiamo con calma. Ti spiego ogni mossa con parole semplici.",
    repertoire: { w: ["italian", "london"], b: ["french", "two-knights"] },
  },
  {
    id: "marta",
    name: "Marta",
    title: "La maestra paziente",
    elo: 1200,
    eloMin: 1000,
    eloMax: 1300,
    carattere: "Incoraggiante, spiega il perché",
    tone: "warm",
    hue: 150,
    greeting: "Ciao! Guardiamo insieme ogni mossa e capiamo perché.",
    repertoire: { w: ["italian", "queens-gambit"], b: ["caro-kann", "queens-gambit-declined"] },
  },
  {
    id: "luca",
    name: "Luca",
    title: "Il capitano del circolo",
    elo: 1600,
    eloMin: 1400,
    eloMax: 1700,
    carattere: "Diretto, da allenatore, sprona",
    tone: "coach",
    hue: 230,
    greeting: "Iniziamo. Voglio vederti giocare con intenzione.",
    repertoire: { w: ["scotch", "vienna"], b: ["sicilian-dragon", "scandinavian"] },
  },
  {
    id: "ilaria",
    name: "Ilaria",
    title: "Maestra FIDE",
    elo: 2000,
    eloMin: 1800,
    eloMax: 2200,
    carattere: "Tecnica: piani e struttura",
    tone: "coach",
    hue: 310,
    greeting: "Pronti. Seguiamo i piani e la struttura della posizione.",
    repertoire: { w: ["queens-gambit", "english"], b: ["nimzo-indian", "slav"] },
  },
  {
    id: "viktor",
    name: "Viktor",
    title: "Grande Maestro",
    elo: 2400,
    eloMin: 2300,
    eloMax: 2800,
    carattere: "Severo, frasi brevi, mai offensivo",
    tone: "strict",
    hue: 20,
    greeting: "Muovi. Ricalcoliamo bene ogni decisione.",
    repertoire: { w: ["ruy-lopez", "queens-gambit"], b: ["sicilian-najdorf", "kings-indian"] },
  },
];

export function getPersonaForElo(elo: number): InstructorPersona {
  return PERSONAS.find((persona) => elo >= persona.eloMin && elo <= persona.eloMax)
    ?? (elo < PERSONAS[0].eloMin ? PERSONAS[0] : PERSONAS[PERSONAS.length - 1]);
}
