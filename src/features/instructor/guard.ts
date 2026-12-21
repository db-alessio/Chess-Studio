import type { MoveRank } from "@/lib/chess";
import type { MoveReview } from "@/lib/review";

export type GuardLevel = "off" | "blunder" | "mistake";

export const GUARD_LEVELS: { id: GuardLevel; label: string }[] = [
  { id: "off", label: "No" },
  { id: "blunder", label: "Errori gravi" },
  { id: "mistake", label: "Anche errori" },
];

export const GUARD_DEFAULT: GuardLevel = "blunder";

const GUARDED: Record<GuardLevel, ReadonlySet<MoveRank>> = {
  off: new Set(),
  blunder: new Set<MoveRank>(["blunder"]),
  mistake: new Set<MoveRank>(["blunder", "mistake", "miss"]),
};

export type GuardState =
  | { status: "idle" }
  | { status: "checking" }
  | { status: "flagged"; review: MoveReview };

export interface GuardInput {
  enabled: boolean;
  level: GuardLevel;
  /** Il motore non è disponibile: la guardia si disattiva da sola. */
  engineError: boolean;
  moveCount: number;
  /** Chiave (`plyKey`) dell'ultima mossa giocata. */
  lastKey: string | null;
  /** Revisione dell'ultima mossa; null/undefined se l'analisi non è ancora pronta. */
  lastReview: MoveReview | null | undefined;
  /** Mosse che l'utente ha già confermato ("gioca comunque") o che ha saltato. */
  acknowledged: ReadonlySet<string>;
}

/**
 * Stato della guardia sull'ultima mossa:
 * - `checking`: analisi in corso, la scacchiera resta bloccata;
 * - `flagged`: errore del livello scelto, la scacchiera resta bloccata finché non si sceglie;
 * - `idle`: si può muovere.
 */
export function getGuardState(input: GuardInput): GuardState {
  if (!input.enabled || input.level === "off" || input.engineError) return { status: "idle" };
  if (input.moveCount === 0 || input.lastKey === null) return { status: "idle" };
  if (input.acknowledged.has(input.lastKey)) return { status: "idle" };
  if (!input.lastReview) return { status: "checking" };
  return GUARDED[input.level].has(input.lastReview.rank)
    ? { status: "flagged", review: input.lastReview }
    : { status: "idle" };
}
