import { Chess, type Move } from "chess.js";

export type Square = Move["from"];
export type Color = Move["color"];
export type PromotionPiece = Extract<
  NonNullable<Move["promotion"]>,
  "q" | "r" | "b" | "n"
>;

export type DrawReason =
  | "stalemate"
  | "threefold-repetition"
  | "fifty-move-rule"
  | "insufficient-material"
  | "draw";

export type GameOutcome =
  | { type: "active"; turn: Color; inCheck: boolean }
  | { type: "checkmate"; winner: Color; loser: Color }
  | { type: "draw"; reason: DrawReason };

export function getLegalMoves(game: Chess, square: Square): Move[] {
  return game.moves({ square, verbose: true });
}

export function getGameOutcome(game: Chess): GameOutcome {
  if (game.isCheckmate()) {
    const loser = game.turn();
    return { type: "checkmate", loser, winner: loser === "w" ? "b" : "w" };
  }

  if (game.isStalemate()) {
    return { type: "draw", reason: "stalemate" };
  }

  if (game.isThreefoldRepetition()) {
    return { type: "draw", reason: "threefold-repetition" };
  }

  if (game.isDrawByFiftyMoves()) {
    return { type: "draw", reason: "fifty-move-rule" };
  }

  if (game.isInsufficientMaterial()) {
    return { type: "draw", reason: "insufficient-material" };
  }

  if (game.isDraw()) {
    return { type: "draw", reason: "draw" };
  }

  return { type: "active", turn: game.turn(), inCheck: game.isCheck() };
}
