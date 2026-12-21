import type { MoveRank, Opening, RepertoireNote } from "@/lib/chess";
import type { InstructorTone } from "./personas";
import type { MoveReview } from "@/lib/review";

/** Due varianti per grado e tono; si alternano in base alla semimossa per non ripetersi. */
const BASE: Record<InstructorTone, Record<MoveRank, [string, string]>> = {
  warm: {
    brilliant: [
      "Che meraviglia! {m} è una mossa geniale: sacrifichi e ci guadagni.",
      "Wow, {m}! Un sacrificio coraggioso e giusto. Complimenti!",
    ],
    great: [
      "Bravissimo, {m} era la mossa che teneva in piedi la posizione.",
      "Ottimo occhio: {m} era praticamente obbligata.",
    ],
    best: ["Esatto, {m} è proprio la mossa migliore!", "Perfetto, {m} è quello che avrebbe giocato il motore."],
    excellent: ["Ottima scelta con {m}, quasi perfetta.", "Molto bene, {m} perde pochissimo."],
    good: ["{m} va bene, andiamo avanti con calma.", "{m} è una mossa giocabile."],
    book: ["{m} è teoria d'apertura: bene, la conosci!", "Si va di teoria con {m}, continua così."],
    tricky: [
      "{m} non è la migliore, ma mette l'avversario in una posizione scomoda: furbo!",
      "Mossa insidiosa, {m}: crea problemi che non sono facili da risolvere.",
    ],
    inaccuracy: ["Mmh, {m} è un po' imprecisa.", "{m} non è male, ma si poteva fare meglio."],
    mistake: ["Ahi, {m} è un errore.", "Occhio, {m} cambia la valutazione a tuo sfavore."],
    miss: [
      "Peccato, con {m} hai lasciato scappare un vantaggio che avevi a portata di mano.",
      "L'avversario aveva sbagliato, ma {m} non ne approfitta.",
    ],
    blunder: ["Ops! {m} è un errore grave.", "Attenzione, {m} butta via molto: è un errore grave."],
  },
  coach: {
    brilliant: ["{m}: sacrificio corretto e profondo. Geniale.", "{m} è un sacrificio di pezzo ben calcolato. Geniale."],
    great: ["{m} è l'unica mossa che regge. Ottimo occhio.", "{m} è critica per la partita, e l'hai trovata."],
    best: ["{m} è la scelta più precisa.", "{m} coincide con la prima scelta del motore."],
    excellent: ["{m} è eccellente, perdi pochissimo.", "{m} è quasi alla pari con la migliore."],
    good: ["{m} è solida, ma c'era qualcosa di leggermente meglio.", "{m} è accettabile, senza di più."],
    book: ["{m} segue la teoria: prosegui lo schema.", "{m} è mossa di libro."],
    tricky: [
      "{m} non è la prima scelta, ma crea una minaccia che l'avversario deve saper risolvere.",
      "{m} è insidiosa: tattica che a questo livello pochi trovano.",
    ],
    inaccuracy: ["{m} è imprecisa: concede qualcosa.", "{m} lascia un piccolo vantaggio all'avversario."],
    mistake: ["{m} è un errore: cambia la valutazione.", "{m} è un errore e peggiora la posizione."],
    miss: [
      "{m} è un'occasione persa: potevi capitalizzare l'errore dell'avversario.",
      "Con {m} lasci andare il vantaggio costruito dall'errore avversario.",
    ],
    blunder: ["{m} è un errore grave e ribalta la partita.", "{m} è un errore grave: la posizione crolla."],
  },
  strict: {
    brilliant: ["{m}. Corretto. Un sacrificio che pochi vedono.", "{m}. Geniale. Non l'avevo previsto."],
    great: ["{m}. L'unica. Bene.", "{m}. Obbligata, e l'hai trovata."],
    best: ["{m}. Nessun appunto.", "{m}. La migliore."],
    excellent: ["{m}. Quasi ineccepibile.", "{m}. Eccellente."],
    good: ["{m}. Accettabile, non di più.", "{m}. Passabile."],
    book: ["{m}. Teoria. Prevedibile.", "{m}. Libro."],
    tricky: ["{m}. Non la migliore, ma fastidiosa per chi deve rispondere.", "{m}. Insidiosa. Vedremo se la risolve."],
    inaccuracy: ["{m}? Imprecisa.", "{m}. Impreciso."],
    mistake: ["{m} è un errore.", "{m}. Errore."],
    miss: ["{m}. Occasione persa.", "{m}. Il vantaggio c'era, l'hai gettato."],
    blunder: ["{m}?? Errore grave.", "{m}. Errore grave. Inaccettabile."],
  },
};

const SUFFIX: Record<InstructorTone, string> = {
  warm: " Meglio {b}.",
  coach: " Era meglio {b}.",
  strict: " Serviva {b}.",
};

const NEEDS_BEST = new Set<MoveRank>(["inaccuracy", "mistake", "miss", "blunder"]);

export function buildComment(tone: InstructorTone, review: MoveReview): string {
  const variants = BASE[tone][review.rank];
  let text = variants[review.ply % 2 === 0 ? 0 : 1].replace(/\{m\}/g, review.san);
  if (NEEDS_BEST.has(review.rank) && review.bestSan) {
    text += SUFFIX[tone].replace(/\{b\}/g, review.bestSan);
  }
  return text;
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
    return `${opening.name}: ${note.step}/${note.total}. Prossima mossa di teoria: ${note.next}.`;
  }
  if (note.who === "you") {
    const lead = tone === "strict" ? "Fuori linea." : "Sei uscito dalla tua linea.";
    return `${lead} Nella ${opening.name} la teoria prevedeva ${note.expected}.`;
  }
  return `L'avversario esce dalla ${opening.name} (la teoria era ${note.expected}): da qui ragiona con la tua testa.`;
}
