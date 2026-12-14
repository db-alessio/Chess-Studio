import { Chess } from "chess.js";
import { describe, expect, it } from "vitest";
import {
  createGameFromMoves,
  getGameOutcome,
  getLegalMoves,
  type ChessMoveRecord,
} from "./index";

describe("legal chess moves", () => {
  it("starts with the standard twenty legal moves", () => {
    const game = new Chess();
    expect(game.moves()).toHaveLength(20);
  });

  it("allows both castling sides when the path is clear", () => {
    const game = new Chess("r3k2r/8/8/8/8/8/8/R3K2R w KQkq - 0 1");
    const moves = getLegalMoves(game, "e1");

    expect(moves.some((move) => move.isKingsideCastle())).toBe(true);
    expect(moves.some((move) => move.isQueensideCastle())).toBe(true);
  });

  it("recognizes en passant as a legal capture", () => {
    const game = new Chess("4k3/8/8/3pP3/8/8/8/4K3 w - d6 0 1");
    const move = getLegalMoves(game, "e5").find((candidate) => candidate.to === "d6");

    expect(move?.isEnPassant()).toBe(true);
    expect(move?.captured).toBe("p");
  });

  it("offers all four promotion choices and applies the selected piece", () => {
    const game = new Chess("4k3/P7/8/8/8/8/8/4K3 w - - 0 1");
    const promotions = getLegalMoves(game, "a7").filter((move) => move.to === "a8");

    expect(promotions.map((move) => move.promotion).sort()).toEqual(["b", "n", "q", "r"]);
    game.move({ from: "a7", to: "a8", promotion: "n" });
    expect(game.get("a8")).toEqual({ color: "w", type: "n" });
  });
});

describe("game outcomes", () => {
  it("recognizes checkmate and reports the winner", () => {
    const game = new Chess();
    for (const [from, to] of [
      ["e2", "e4"],
      ["e7", "e5"],
      ["d1", "h5"],
      ["b8", "c6"],
      ["f1", "c4"],
      ["g8", "f6"],
      ["h5", "f7"],
    ] as const) {
      game.move({ from, to });
    }

    expect(game.isCheckmate()).toBe(true);
    expect(getGameOutcome(game)).toEqual({ type: "checkmate", winner: "w", loser: "b" });
  });

  it("recognizes stalemate", () => {
    const game = new Chess("7k/5Q2/6K1/8/8/8/8/8 b - - 0 1");
    expect(getGameOutcome(game)).toEqual({ type: "draw", reason: "stalemate" });
  });

  it("recognizes threefold repetition", () => {
    const moves: ChessMoveRecord[] = [
      { from: "g1", to: "f3" },
      { from: "g8", to: "f6" },
      { from: "f3", to: "g1" },
      { from: "f6", to: "g8" },
      { from: "g1", to: "f3" },
      { from: "g8", to: "f6" },
      { from: "f3", to: "g1" },
      { from: "f6", to: "g8" },
    ];
    const game = createGameFromMoves(moves);

    expect(getGameOutcome(game)).toEqual({ type: "draw", reason: "threefold-repetition" });
  });

  it("recognizes the fifty-move rule", () => {
    const game = new Chess("7k/8/8/8/8/8/2R5/K7 w - - 100 51");
    expect(getGameOutcome(game)).toEqual({ type: "draw", reason: "fifty-move-rule" });
  });

  it("recognizes insufficient material", () => {
    const game = new Chess("8/8/8/8/8/2k5/8/4K3 w - - 0 1");
    expect(getGameOutcome(game)).toEqual({ type: "draw", reason: "insufficient-material" });
  });
});
