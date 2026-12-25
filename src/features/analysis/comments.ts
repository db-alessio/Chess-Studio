import { Chess, type Move } from "chess.js";
import {
  GREAT_MIN_GAP,
  getTacticKind,
  isChessSquare,
  scoreToExpectedPoints,
  uciToMove,
  type Square,
} from "@/lib/chess";
import type { PlyAnalysis } from "@/lib/review";
import type { MoveRank } from "@/lib/chess";

export interface MoveCommentInput {
  move: Move;
  previousMove?: Move;
  analysis: PlyAnalysis | undefined;
  rank: MoveRank;
  elo: number;
  perspective: "user" | "opponent" | "neutral";
}

const PIECE_NAMES: Record<Move["piece"], string> = {
  p: "pedone",
  n: "cavallo",
  b: "alfiere",
  r: "torre",
  q: "donna",
  k: "re",
};

export function buildMoveComment({
  move,
  previousMove,
  analysis,
  rank,
  elo,
  perspective,
}: MoveCommentInput): string {
  const before = new Chess(move.before);
  const after = new Chess(move.after);
  const pieceName = PIECE_NAMES[move.piece];
  const from = move.from;
  const to = move.to;
  const neutralName = move.color === "w" ? "Il Bianco" : "Il Nero";
  const neutralPossessive = move.color === "w" ? "del Bianco" : "del Nero";
  const phrase = (user: string, opponent: string, neutral: string) =>
    perspective === "user" ? user : perspective === "opponent" ? opponent : neutral;

  if (after.isCheckmate()) {
    return phrase(
      "Hai dato matto: la posizione è chiusa.",
      "L'avversario ha dato matto.",
      `${neutralName} ha dato matto: la posizione è chiusa.`,
    );
  }

  const first = analysis?.before[0];
  const second = analysis?.before[1];
  if (first && second) {
    const gap = scoreToExpectedPoints(first, elo) - scoreToExpectedPoints(second, elo);
    if (gap >= GREAT_MIN_GAP) {
      const best = uciToMove(move.before, first.move);
      if (best) {
        return phrase(
          `Questa era praticamente l'unica mossa buona: ${best.san} era decisiva.`,
          `L'avversario ha scelto l'unica continuazione realmente buona: ${best.san}.`,
          `${neutralName} ha scelto l'unica continuazione realmente buona: ${best.san}.`,
        );
      }
    }
  }

  if (before.isCheck()) {
    if (move.captured) {
      return phrase(
        "Hai parato lo scacco catturando il pezzo attaccante.",
        "L'avversario ha parato lo scacco catturando il pezzo attaccante.",
        `${neutralName} ha parato lo scacco catturando il pezzo attaccante.`,
      );
    }
    const toSquare = to as Square;
    if (isChessSquare(toSquare) && after.isAttacked(toSquare, move.color === "w" ? "b" : "w")) {
      return phrase(
        `Hai parato lo scacco muovendo il re in ${to}, ma la casa resta sotto pressione.`,
        `L'avversario ha parato lo scacco muovendo il re in ${to}.`,
        `${neutralName} ha parato lo scacco muovendo il re in ${to}.`,
      );
    }
    return phrase(
      "Hai trovato una difesa dello scacco.",
      "L'avversario ha trovato una difesa dello scacco.",
      `${neutralName} ha trovato una difesa dello scacco.`,
    );
  }

  if (move.piece !== "p" && move.from !== move.to) {
    const opposite = move.color === "w" ? "b" : "w";
    if (before.isAttacked(from as Square, opposite) && !after.isAttacked(to as Square, opposite)) {
      return phrase(
        `Il ${pieceName} in ${from} era attaccato. In ${to} è al sicuro.`,
        `Il ${pieceName} dell'avversario in ${from} era attaccato. In ${to} è al sicuro.`,
        `Il ${pieceName} ${neutralPossessive} in ${from} era attaccato. In ${to} è al sicuro.`,
      );
    }
  }

  if (move.piece !== "p" && after.isAttacked(to as Square, move.color === "w" ? "b" : "w")) {
    if (rank === "brilliant") {
      return phrase(
        `Hai sacrificato il ${pieceName} in ${to}; il compenso vale il sacrificio.`,
        `L'avversario ha sacrificato il ${pieceName} in ${to}; il compenso vale il sacrificio.`,
        `${neutralName} ha sacrificato il ${pieceName} in ${to}; il compenso vale il sacrificio.`,
      );
    }
    if (rank === "best" || rank === "great" || rank === "excellent") {
      return phrase(
        `Il ${pieceName} in ${to} è attivo e mantiene una buona continuazione.`,
        `Il ${pieceName} dell'avversario in ${to} resta attivo e mantiene una buona continuazione.`,
        `Il ${pieceName} del ${move.color === "w" ? "Bianco" : "Nero"} in ${to} resta attivo e mantiene una buona continuazione.`,
      );
    }
    return phrase(
      `Il ${pieceName} in ${to} è rimasto in presa.`,
      `Il ${pieceName} dell'avversario in ${to} è rimasto in presa.`,
      `Il ${pieceName} ${neutralPossessive} in ${to} è rimasto in presa.`,
    );
  }

  if (first) {
    const best = uciToMove(move.before, first.move);
    if (best) {
      const tacticKind = getTacticKind(best, elo);
      if (tacticKind === "fork") {
        return phrase(
          `La posizione concede una forchetta. Occhi su ${best.to}.`,
          `L'avversario poteva creare una forchetta su ${best.to}.`,
          `${neutralName} poteva creare una forchetta su ${best.to}.`,
        );
      }
      if (tacticKind === "mate-threat") {
        return phrase(
          `C'era una minaccia di matto: la migliore era ${best.san}.`,
          `L'avversario minacciava matto con ${best.san}.`,
          `${neutralName} minacciava matto con ${best.san}.`,
        );
      }
    }
  }

  if (move.captured) {
    if (previousMove?.captured && previousMove.to === move.to) {
      return phrase(
        `Hai ripreso il pezzo in ${to}.`,
        `L'avversario ha ripreso il pezzo in ${to}.`,
        `${neutralName} ha ripreso il pezzo in ${to}.`,
      );
    }
    return phrase(
      `Hai catturato un ${PIECE_NAMES[move.captured === "p" ? "p" : move.captured]} in ${to}.`,
      `L'avversario ha catturato un pezzo in ${to}.`,
      `${neutralName} ha catturato un pezzo in ${to}.`,
    );
  }

  if (move.isKingsideCastle() || move.isQueensideCastle()) {
    return phrase("Hai arroccato e messo al sicuro il re.", "L'avversario ha arroccato.", `${neutralName} ha arroccato.`);
  }

  if (["n", "b"].includes(move.piece) && Number(from[1]) <= 2) {
    return phrase("Hai sviluppato un pezzo leggero.", "L'avversario ha sviluppato un pezzo leggero.", `${neutralName} ha sviluppato un pezzo leggero.`);
  }

  if (["d4", "d5", "e4", "e5", "c4"].includes(to)) {
    return phrase("Hai preso controllo del centro.", "L'avversario ha preso controllo del centro.", `${neutralName} ha preso controllo del centro.`);
  }

  const generic: Record<MoveRank, [string, string, string]> = {
    brilliant: ["Questa mossa è stata eccezionale.", "Questa mossa dell'avversario è stata eccezionale.", `${neutralName} ha giocato una mossa eccezionale.`],
    great: ["Questa era una continuazione molto forte.", "L'avversario ha trovato una continuazione molto forte.", `${neutralName} ha trovato una continuazione molto forte.`],
    best: ["Hai giocato la continuazione migliore.", "L'avversario ha giocato la continuazione migliore.", `${neutralName} ha giocato la continuazione migliore.`],
    excellent: ["Hai mantenuto bene il vantaggio.", "L'avversario ha mantenuto bene il vantaggio.", `${neutralName} ha mantenuto bene il vantaggio.`],
    good: ["Hai scelto una continuazione solida.", "L'avversario ha scelto una continuazione solida.", `${neutralName} ha scelto una continuazione solida.`],
    book: ["La mossa segue la teoria.", "L'avversario ha seguito la teoria.", `${neutralName} ha seguito la teoria.`],
    tricky: ["La posizione era insidiosa.", "L'avversario ha giocato in una posizione insidiosa.", `${neutralName} ha giocato in una posizione insidiosa.`],
    inaccuracy: ["Puoi cercare una continuazione più precisa.", "L'avversario ha lasciato margine a una continuazione migliore.", `${neutralName} ha lasciato margine a una continuazione migliore.`],
    mistake: ["Questa mossa ha indebolito la tua posizione.", "Questa mossa ha indebolito la posizione dell'avversario.", `${neutralName} ha indebolito la propria posizione.`],
    miss: ["Hai lasciato passare un'occasione.", "L'avversario ha lasciato passare un'occasione.", `${neutralName} ha lasciato passare un'occasione.`],
    blunder: ["Questa mossa ha aperto una grave perdita.", "Questa mossa ha aperto una grave perdita.", `${neutralName} ha subito una grave perdita.`],
  };
  const selected = generic[rank];
  return perspective === "user" ? selected[0] : perspective === "opponent" ? selected[1] : selected[2];
}
