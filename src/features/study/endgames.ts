import { z } from "zod";
import { Chess, type Color } from "chess.js";

export type EndgameObjective = "win" | "draw";

export interface EndgamePosition {
  id: string;
  title: string;
  fen: string;
  objective: EndgameObjective;
  explanation: string;
}

export const endgameProgressSchema = z.object({
  completedIds: z.array(z.string()),
});

export const ENDGAME_POSITIONS: EndgamePosition[] = [
  {
    id: "queen-mate-1",
    title: "Matto con Donna",
    fen: "7k/8/5KQ1/8/8/8/8/8 w - - 0 1",
    objective: "win",
    explanation: "Avvicina re e donna senza lasciare case di fuga al re avversario.",
  },
  {
    id: "queen-mate-2",
    title: "Donna: scacco matto in angolo",
    fen: "7k/8/6K1/8/8/8/Q7/8 w - - 0 1",
    objective: "win",
    explanation: "Usa il re per limitare il bordo e cerca il controllo della casa vicina.",
  },
  {
    id: "rook-mate-1",
    title: "Matto con Torre",
    fen: "7k/8/5KR1/8/8/8/8/8 w - - 0 1",
    objective: "win",
    explanation: "Riduci lo spazio del re avversario con la torre, usando il re come barriera.",
  },
  {
    id: "rook-mate-2",
    title: "Torre: tagliare le vie",
    fen: "8/8/8/8/5k2/8/6R1/6K1 w - - 0 1",
    objective: "win",
    explanation: "La torre controlla una traversa e il re chiude le vie di allontanamento.",
  },
  {
    id: "two-bishops",
    title: "Matto con due Alfieri",
    fen: "k7/8/1K6/2B5/8/7B/8/8 w - - 0 1",
    objective: "win",
    explanation: "Gli alfieri coprono diagonali diverse e spingono il re verso un angolo.",
  },
  {
    id: "king-pawn-opposition",
    title: "Re e pedone: opposizione",
    fen: "8/8/8/3k4/8/3K4/4P3/8 w - - 0 1",
    objective: "draw",
    explanation: "Cerca l'opposizione prima di avanzare il pedone verso la promozione.",
  },
  {
    id: "king-pawn-square",
    title: "Re e pedone: quadrato",
    fen: "8/8/8/8/3k4/8/3PK3/8 w - - 0 1",
    objective: "draw",
    explanation: "Conta il quadrato del pedone e avvicina il re alle case decisive.",
  },
  {
    id: "lucena",
    title: "Lucena",
    fen: "1K6/1P1k4/8/8/8/8/r7/2R5 w - - 0 1",
    objective: "win",
    explanation: "Prepara la torre a costruire un riparo per il re mentre il pedone avanza.",
  },
  {
    id: "philidor",
    title: "Philidor",
    fen: "4k3/8/7r/4PK2/8/8/8/R7 b - - 0 1",
    objective: "draw",
    explanation: "Difendi mantenendo la torre sulla terza traversa e aspettando il momento adatto.",
  },
  {
    id: "queen-pawn-7",
    title: "Donna contro pedone in settima",
    fen: "7k/P7/6K1/8/8/8/2Q5/8 w - - 0 1",
    objective: "win",
    explanation: "Avvicina il re alla donna e controlla le case di promozione del pedone.",
  },
];

export const endgamePositionSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  fen: z.string().min(1),
  objective: z.enum(["win", "draw"]),
  explanation: z.string().min(1),
});

export type EndgameStatus =
  | { kind: "active" }
  | { kind: "success" }
  | { kind: "failure"; reason: "matto-sbagliato" | "patta-sbagliata" | "valutazione-pari" };

export function judgeEndgameStatus({
  game,
  objective,
  playerColor,
  evaluationCp,
}: {
  game: Chess;
  objective: EndgameObjective;
  playerColor: Color;
  evaluationCp?: number;
}): EndgameStatus {
  if (objective === "win" && evaluationCp !== undefined && Math.abs(evaluationCp) <= 10) {
    return { kind: "failure", reason: "valutazione-pari" };
  }
  if (game.isCheckmate()) {
    const winner = game.turn() === "w" ? "b" : "w";
    if (objective === "win" && winner === playerColor) return { kind: "success" };
    return {
      kind: "failure",
      reason: objective === "win" ? "matto-sbagliato" : "matto-sbagliato",
    };
  }
  if (game.isDraw()) {
    return objective === "draw"
      ? { kind: "success" }
      : { kind: "failure", reason: "patta-sbagliata" };
  }
  return { kind: "active" };
}
