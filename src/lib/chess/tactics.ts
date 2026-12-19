import { Chess, type Move } from "chess.js";

type Square = Move["from"];
type Color = Move["color"];

const VALUE = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 100 } as const;

export type TacticKind = "sacrifice" | "fork" | "mate-threat";

/**
 * Guadagno netto di chi cattura per primo su una casa (static exchange evaluation).
 * `onSquare` è il valore del pezzo da catturare; le liste sono i valori degli attaccanti
 * di chi cattura e dei difensori, in qualunque ordine.
 */
export function exchangeGain(
  onSquare: number,
  attackers: readonly number[],
  defenders: readonly number[],
): number {
  const [first, ...rest] = [...attackers].sort((a, b) => a - b);
  if (first === undefined) return 0;
  const sortedDefenders = [...defenders].sort((a, b) => a - b);
  return Math.max(0, onSquare - exchangeGain(first, sortedDefenders, rest));
}

function pieceValue(game: Chess, square: Square): number {
  const piece = game.get(square);
  return piece ? VALUE[piece.type] : 0;
}

function opposite(color: Color): Color {
  return color === "w" ? "b" : "w";
}

/** Guadagno dell'avversario se cattura sulla casa di arrivo della mossa. */
function opponentGainOnDestination(move: Move, game: Chess): number {
  const moved = VALUE[move.promotion ?? move.piece];
  const attackers = game.attackers(move.to, opposite(move.color)).map((s) => pieceValue(game, s));
  const defenders = game.attackers(move.to, move.color).map((s) => pieceValue(game, s));
  return exchangeGain(moved, attackers, defenders);
}

/**
 * Euristica: la mossa cede materiale netto (almeno un pezzo contro un pedone).
 * Per i livelli bassi basta un po' meno: chess.com è più generoso con chi ha Elo basso.
 */
export function isSacrifice(move: Move, elo: number): boolean {
  if (move.piece === "k") return false;
  const game = new Chess(move.after);
  const captured = move.captured ? VALUE[move.captured] : 0;
  const net = captured - opponentGainOnDestination(move, game);
  const threshold = elo >= 2200 ? 3 : 2;
  return net <= -threshold;
}

/** Il pezzo mosso attacca almeno due bersagli di valore (re compreso) senza poter essere preso gratis. */
export function isFork(move: Move): boolean {
  if (move.piece === "k") return false;
  const game = new Chess(move.after);
  const mover = move.color;
  const opponent = opposite(mover);
  if (opponentGainOnDestination(move, game) > 0) return false;

  const movedValue = VALUE[move.promotion ?? move.piece];
  const targets = game
    .board()
    .flat()
    .filter((piece) => piece !== null && piece.color === opponent && piece.type !== "p")
    .filter((piece) => {
      if (!piece) return false;
      if (!game.attackers(piece.square, mover).includes(move.to)) return false;
      if (piece.type === "k") return true;
      const value = VALUE[piece.type];
      const defended = game.attackers(piece.square, opponent).length > 0;
      return value >= 3 && (value > movedValue || !defended);
    });
  return targets.length >= 2;
}

/** Se l'avversario "passasse", il giocatore avrebbe matto in uno. Non vale se la mossa dà scacco. */
export function threatensMate(move: Move): boolean {
  if (new Chess(move.after).isCheck()) return false;
  const fields = move.after.split(" ");
  fields[1] = move.color;
  fields[3] = "-";
  try {
    return new Chess(fields.join(" ")).moves().some((san) => san.endsWith("#"));
  } catch {
    return false;
  }
}

export function getTacticKind(move: Move, elo: number): TacticKind | null {
  if (isSacrifice(move, elo)) return "sacrifice";
  if (isFork(move)) return "fork";
  if (threatensMate(move)) return "mate-threat";
  return null;
}

/** Ritirata: pezzo (non pedone) che arretra verso la propria prima traversa senza catturare. */
export function isRetreat(move: Move): boolean {
  if (move.piece === "p" || move.captured) return false;
  const from = Number(move.from[1]);
  const to = Number(move.to[1]);
  return move.color === "w" ? to < from : to > from;
}

/** Ripresa semplice: cattura sulla stessa casa dell'ultima cattura dell'avversario. */
export function isRecapture(move: Move, previous: Move | undefined): boolean {
  return Boolean(move.captured && previous?.captured && previous.to === move.to);
}

/**
 * "Tricky" (chess.com): mossa buona o imprecisa che mette l'avversario in difficoltà con un
 * sacrificio o una minaccia tattica, quando la mossa migliore non è dello stesso tipo.
 */
export function isTrickyMove(
  move: Move,
  previous: Move | undefined,
  bestMove: Move | null,
  elo: number,
): boolean {
  if (isRetreat(move) || isRecapture(move, previous)) return false;
  const kind = getTacticKind(move, elo);
  if (!kind) return false;
  const bestKind = bestMove ? getTacticKind(bestMove, elo) : null;
  return bestKind !== kind;
}
