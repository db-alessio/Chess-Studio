import type { Opening, RepertoireNote } from "@/lib/chess";
import type { MoveRank } from "@/lib/chess";
import type { InstructorPersona } from "./personas";
import type { MoveReview } from "@/lib/review";
import { PERSONA_COMMENTS, PERSONA_END_GAME, PERSONA_THEORY_EXIT } from "./comments-data";

function deterministicVariant(review: MoveReview): number {
  const text = `${review.ply}:${review.san}:${review.rank}`;
  let hash = 0;
  for (let index = 0; index < text.length; index += 1) {
    hash = ((hash << 5) - hash + text.charCodeAt(index)) | 0;
  }
  return Math.abs(hash) % 3;
}

export function buildComment(persona: InstructorPersona, review: MoveReview): string {
  const base = PERSONA_COMMENTS[persona.id]?.[review.rank]
    ?? PERSONA_COMMENTS.ada[review.rank];
  if (persona.id === "ada") {
    const variant = base[deterministicVariant(review)];
    if (persona.elo < 1200) return variant;
    if (persona.elo <= 1900) {
      const midComments: Record<MoveRank, readonly [string, string, string]> = {
        brilliant: ["Trovata brillante: l'idea sfrutta il piano.", "La soluzione è forte perché migliora le tue possibilità.", "Ottima combinazione di iniziativa e struttura."],
        great: ["Ottima continuazione nel piano.", "Hai trovato una mossa che migliora coordinazione e attività.", "Questo rafforza il piano principale."],
        best: ["Corretta: è la continuazione più coerente.", "Migliore anche per il controllo dei tempi.", "Scelta precisa nel contesto della posizione."],
        excellent: ["Molto precisa e coerente.", "Hai gestito bene i fattori principali.", "Ottima, mantiene equilibrio e iniziativa."],
        good: ["Solida e ragionevole.", "Accettabile, purché continui il piano.", "Buona, ora valuta la risposta avversaria."],
        book: ["Resta sulla linea conosciuta.", "La teoria riconosce questa continuazione.", "Coerente con il repertorio preparato."],
        tricky: ["Posizione delicata: controlla piano e risposte.", "La mossa crea domande all'avversario.", "Valuta struttura e iniziativa prima di proseguire."],
        inaccuracy: ["Imprecisione: concedi un po' di iniziativa.", "C'era una continuazione più precisa.", "Il piano resta, ma perdi un tempo utile."],
        mistake: ["Errore: indebolisce la coordinazione.", "Questa continuazione costa un tempo o spazio.", "Ferma il piano e rivedi la risposta."],
        miss: ["Occasione mancata: cercavi il piano più forte.", "La chance utile non è stata valutata.", "Rivedi la minaccia e la continuazione."],
        blunder: ["Errore grave: il piano perde efficacia.", "Questa cambia la valutazione in modo decisivo.", "Ricalcola struttura, tempo e risposta."],
      };
      return midComments[review.rank][deterministicVariant(review)];
    }
    const technicalComments: Record<MoveRank, readonly [string, string, string]> = {
      brilliant: ["Conversione brillante: la tattica sfrutta debolezze latenti.", "Soluzione eccellente, coerente con iniziativa e struttura.", "Idea di alto livello: massimizza forze e tempi."],
      great: ["Ottima mossa posizionale-tattica.", "La continuazione migliora coordinazione, tempi e dinamica.", "Forte: neutralizza il piano avversario mantenendo iniziativa."],
      best: ["Equivalente al motore: continui la valutazione più precisa.", "Corretto; minimizza i difetti strutturali e massimizza l'attività.", "Coerente con l'equilibrio di spazio, tempi e iniziativa."],
      excellent: ["Precisa nella transizione posizionale.", "Conserva efficienza dei pezzi e profilo del finale.", "Ottima gestione di tempo, struttura e iniziativa."],
      good: ["Solida, con compensazioni controllabili.", "Accettabile ma richiede precisione posizionale.", "Buona continuazione, valuta cambi e profili finali."],
      book: ["Conforme alla linea teorica.", "Resti nella preparazione teorica.", "Continuazione teorica riconosciuta."],
      tricky: ["Posizione critica: valuta dinamica e struttura.", "L'iniziativa richiede calcolo preciso.", "Complicazione di medio gioco con fattori multipli."],
      inaccuracy: ["Imprecisione: si altera il profilo dei finali.", "Concede iniziativa senza compensazione sufficiente.", "Precisione inferiore: la coordinazione peggiora."],
      mistake: ["Errore tattico-posizionale: deteriora la struttura.", "Costo netto in tempo e attività.", "La continuazione perde efficienza strategica."],
      miss: ["Occasione tattica trascurata.", "Chance concreta non convertita.", "Il piano migliore non è stato individuato nel calcolo."],
      blunder: ["Errore decisivo: collassa il margine posizionale.", "Caduta valutativa grave, ricalcola la variante principale.", "Regalo tattico con conseguenze strutturali."],
    };
    return technicalComments[review.rank][deterministicVariant(review)];
  }
  return base[deterministicVariant(review)];
}

export function buildEndGameComment(
  persona: InstructorPersona,
  outcome: "win" | "loss" | "draw",
  seed = 0,
): string {
  const variants = PERSONA_END_GAME[persona.id][outcome];
  return variants[((seed % variants.length) + variants.length) % variants.length];
}

export function buildTheoryExitComment(persona: InstructorPersona, seed = 0): string {
  const variants = PERSONA_THEORY_EXIT[persona.id];
  return variants[((seed % variants.length) + variants.length) % variants.length];
}

/** Commento sull'apertura scelta; stringa vuota se non c'è nulla da dire. */
export function buildRepertoireNote(
  persona: InstructorPersona,
  note: RepertoireNote | null,
  opening: Opening | null,
): string {
  if (!note || !opening) return "";
  if (note.kind === "line") {
    if (note.next === null) return `Linea completata: la ${opening.name} è tutta qui (${note.total} semimosse).`;
    return `${opening.name}: ${note.step}/${note.total}. Restiamo sulla linea preparata.`;
  }
  if (note.who === "you") {
    const lead = buildTheoryExitComment(persona);
    return `${lead} Qui cambia la ${opening.name}.`;
  }
  return `L'avversario esce dalla ${opening.name}: da qui ragiona con la tua testa.`;
}
