import type { MoveRank, Opening, RepertoireNote } from "@/lib/chess";
import type { InstructorTone } from "./personas";
import type { MoveReview } from "@/lib/review";

const COMMENTS: Record<MoveRank, readonly [string, string, string]> = {
  brilliant: [
    "Bella, non l'avevo vista.",
    "Questa è la trovata che cercavo.",
    "Bella idea. Ti porta lontano.",
  ],
  great: [
    "Ottimo, tieni la partita in mano.",
    "Hai trovato una continuazione importante.",
    "Questo cambia la partita nel modo giusto.",
  ],
  best: [
    "Precisa.",
    "Esatto, vai nella direzione giusta.",
    "Giusta.",
  ],
  excellent: [
    "Ottima scelta.",
    "Molto bene, la posizione resta nelle tue mani.",
    "Quasi senza cedimenti.",
  ],
  good: [
    "Va bene.",
    "Una continuazione solida.",
    "Ci sta, puoi proseguire.",
  ],
  book: [
    "Qui segue la teoria.",
    "Conosci bene la linea.",
    "Resta sulla strada preparata.",
  ],
  tricky: [
    "Non è semplice, ma crea problemi.",
    "Una continuazione un po' nascosta.",
    "Stai mettendo l'avversario sotto pressione.",
  ],
  inaccuracy: [
    "Questa concede qualcosa.",
    "Si poteva fare di meglio.",
    "Piccola imprecisione.",
  ],
  mistake: [
    "Ahi, così perdi qualcosa.",
    "Qui lasci troppo all'avversario.",
    "Un errore, ma si può correggere.",
  ],
  miss: [
    "L'occasione c'era.",
    "L'avversario ha ceduto un vantaggio, ma non lo hai preso.",
    "Questa occasione passa.",
  ],
  blunder: [
    "Ahi, così perdi la donna.",
    "Un errore grave. Occhio alla prossima.",
    "Qui la partita cambia in modo netto.",
  ],
};

function deterministicVariant(review: MoveReview): number {
  const text = `${review.ply}:${review.san}:${review.rank}`;
  let hash = 0;
  for (let index = 0; index < text.length; index += 1) {
    hash = ((hash << 5) - hash + text.charCodeAt(index)) | 0;
  }
  return Math.abs(hash) % 3;
}

export function buildComment(tone: InstructorTone, review: MoveReview): string {
  void tone;
  return COMMENTS[review.rank][deterministicVariant(review)];
}

/** Commento sull'apertura scelta; stringa vuota se non c'è nulla da dire. */
export function buildRepertoireNote(
  tone: InstructorTone,
  note: RepertoireNote | null,
  opening: Opening | null,
): string {
  if (!note || !opening) return "";
  if (note.kind === "line") {
    if (note.next === null) return `Linea completata: la ${opening.name} è tutta qui (${note.total} semimosse).`;
    return `${opening.name}: ${note.step}/${note.total}. Restiamo sulla linea preparata.`;
  }
  if (note.who === "you") {
    const lead = tone === "strict" ? "Fuori linea." : "Sei uscito dalla tua linea.";
    return `${lead} Qui cambia la ${opening.name}.`;
  }
  return `L'avversario esce dalla ${opening.name}: da qui ragiona con la tua testa.`;
}
