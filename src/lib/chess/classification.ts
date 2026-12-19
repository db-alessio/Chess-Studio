/**
 * Classificazione delle mosse sul modello "Expected Points" di chess.com (Classification V2).
 *
 * Le soglie sulle perdite di punti attesi (Best/Excellent/Good/Inaccuracy/Mistake/Blunder)
 * sono quelle pubblicate da chess.com. La curva che trasforma la valutazione del motore in
 * punti attesi, invece, NON è pubblica: qui è una sigmoide la cui pendenza dipende dall'Elo
 * (approssimazione nostra). Brilliant, Great, Tricky e Miss sono euristiche nostre che
 * seguono le definizioni pubbliche, non gli algoritmi di chess.com.
 */

export type MoveRank =
  | "brilliant"
  | "great"
  | "best"
  | "excellent"
  | "good"
  | "book"
  | "tricky"
  | "inaccuracy"
  | "mistake"
  | "miss"
  | "blunder";

export const RANK_INFO: Record<MoveRank, { label: string; symbol: string }> = {
  brilliant: { label: "Geniale", symbol: "!!" },
  great: { label: "Ottima", symbol: "!" },
  best: { label: "Migliore", symbol: "★" },
  excellent: { label: "Eccellente", symbol: "✓" },
  good: { label: "Buona", symbol: "•" },
  book: { label: "Libro", symbol: "≡" },
  tricky: { label: "Insidiosa", symbol: "!?" },
  inaccuracy: { label: "Imprecisione", symbol: "?!" },
  mistake: { label: "Errore", symbol: "?" },
  miss: { label: "Occasione persa", symbol: "✕" },
  blunder: { label: "Errore grave", symbol: "??" },
};

export const ELO_MIN = 600;
export const ELO_MAX = 2800;

/** Soglie di chess.com sui punti attesi persi (0 = nessuna perdita, 1 = partita persa). */
export const LOSS_LIMITS = {
  excellent: 0.02,
  good: 0.05,
  inaccuracy: 0.1,
  mistake: 0.2,
} as const;

/** Brilliant: mossa migliore o quasi, senza finire in posizione cattiva né essere già vinti. */
export const BRILLIANT_MAX_LOSS = 0.01;
export const BRILLIANT_MIN_EP = 0.4;
export const BRILLIANT_MAX_ALTERNATIVE_EP = 0.9;
/** Great: la seconda mossa migliore vale almeno questo in meno (mossa quasi obbligata). */
export const GREAT_MIN_GAP = 0.15;
/**
 * Miss: l'avversario ha sbagliato (perdita >=), potevi essere vincente (>=) e ora sei pari
 * (tra i due limiti). Se sei già in posizione persa resta un errore grave.
 */
export const MISS_OPPONENT_MIN_LOSS = 0.1;
export const MISS_WINNING_EP = 0.7;
export const MISS_RESULT_MAX_EP = 0.6;
export const MISS_RESULT_MIN_EP = 0.35;

function clamp01(value: number): number {
  return Math.min(1, Math.max(0, value));
}

/** Pendenza della sigmoide: valutazioni più "piatte" per i livelli bassi, più nette per i forti. */
export function steepness(elo: number): number {
  const t = clamp01((elo - ELO_MIN) / (ELO_MAX - ELO_MIN));
  return 0.0025 + 0.002 * t;
}

/** Punti attesi (0-1) di chi muove, dato un punteggio in centipawn. */
export function expectedPoints(cp: number, elo: number): number {
  return 1 / (1 + Math.exp(-steepness(elo) * cp));
}

export function scoreToExpectedPoints(
  score: { cp?: number; mate?: number },
  elo: number,
): number {
  if (score.mate !== undefined) return score.mate > 0 ? 1 : 0;
  return expectedPoints(score.cp ?? 0, elo);
}

export interface ClassifyInput {
  /** Punti attesi di chi muove dopo la mossa migliore del motore. */
  epBest: number;
  /** Punti attesi di chi muove dopo la mossa giocata. */
  epPlayed: number;
  /** Punti attesi dopo la seconda miglior mossa, se esiste. */
  epSecond?: number;
  playedIsBest: boolean;
  /** La sequenza è teoria d'apertura nota. */
  isBook: boolean;
  /** La mossa è un buon sacrificio di pezzo (euristica). */
  isSacrifice: boolean;
  /** La mossa crea una minaccia tattica (sacrificio, forchetta, minaccia di matto) che la migliore non crea. */
  isTricky: boolean;
  /** Punti attesi persi dalla mossa precedente dell'avversario, se nota. */
  opponentLastLoss: number | null;
}

export function classifyMove(input: ClassifyInput): MoveRank {
  const { epBest, epPlayed, epSecond, playedIsBest, isBook, isSacrifice, isTricky } = input;
  const loss = Math.max(0, epBest - epPlayed);

  if (isBook && loss <= LOSS_LIMITS.good) return "book";

  if (playedIsBest || loss <= LOSS_LIMITS.excellent) {
    const nearlyBest = playedIsBest || loss <= BRILLIANT_MAX_LOSS;
    const alternative = epSecond ?? epBest;
    if (
      isSacrifice &&
      nearlyBest &&
      epPlayed >= BRILLIANT_MIN_EP &&
      alternative < BRILLIANT_MAX_ALTERNATIVE_EP
    ) {
      return "brilliant";
    }
    if (playedIsBest && epSecond !== undefined && epBest - epSecond >= GREAT_MIN_GAP) {
      return "great";
    }
    return playedIsBest ? "best" : "excellent";
  }

  if (loss <= LOSS_LIMITS.good) return isTricky ? "tricky" : "good";
  if (loss <= LOSS_LIMITS.inaccuracy) return isTricky ? "tricky" : "inaccuracy";

  const missed =
    input.opponentLastLoss !== null &&
    input.opponentLastLoss >= MISS_OPPONENT_MIN_LOSS &&
    epBest >= MISS_WINNING_EP &&
    epPlayed < MISS_RESULT_MAX_EP &&
    epPlayed >= MISS_RESULT_MIN_EP;
  if (missed) return "miss";

  return loss <= LOSS_LIMITS.mistake ? "mistake" : "blunder";
}
