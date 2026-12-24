import { Chess, type Move } from "chess.js";

export * from "./classification";
export * from "./notation";
export * from "./openings";
export * from "./pgn";
export * from "./tactics";
export * from "./material";
export * from "./phases";

export type Square = Move["from"];
export type Color = Move["color"];
export type PromotionPiece = Extract<
  NonNullable<Move["promotion"]>,
  "q" | "r" | "b" | "n"
>;
export type ChessMoveRecord = {
  from: Square;
  to: Square;
  promotion?: PromotionPiece;
};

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

export function isChessSquare(value: string): value is Square {
  return /^[a-h][1-8]$/.test(value);
}

export function createGameFromMoves(moves: readonly ChessMoveRecord[]): Chess {
  const game = new Chess();
  for (const move of moves) {
    game.move(move);
  }
  return game;
}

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
