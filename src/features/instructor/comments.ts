import type { Opening, RepertoireNote } from "@/lib/chess";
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
  return PERSONA_COMMENTS[persona.id][review.rank][deterministicVariant(review)];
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
