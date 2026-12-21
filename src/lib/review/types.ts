import type { Color, MoveRank, RepertoireNote } from "@/lib/chess";

export interface MoveReview {
  ply: number;
  san: string;
  color: Color;
  rank: MoveRank;
  /** Mossa migliore in SAN, se diversa da quella giocata. */
  bestSan: string | null;
  /** Punti attesi (0-1) di chi ha mosso, dopo la mossa. */
  ep: number;
  /** Punti attesi persi rispetto alla mossa migliore (0-1). */
  loss: number;
  /** Stato rispetto all'apertura scelta, se ce n'è una. */
  repertoire: RepertoireNote | null;
}
