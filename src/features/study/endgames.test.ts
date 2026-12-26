import { Chess } from "chess.js";
import { describe, expect, it } from "vitest";
import { ENDGAME_POSITIONS, endgamePositionSchema, judgeEndgameStatus } from "./endgames";

describe("endgame positions", () => {
  it("uses the requested corrected FENs", () => {
    expect(ENDGAME_POSITIONS.find((item) => item.id === "queen-mate-2")?.fen)
      .toBe("7k/8/6K1/8/8/8/Q7/8 w - - 0 1");
    expect(ENDGAME_POSITIONS.find((item) => item.id === "lucena")?.fen)
      .toBe("1K6/1P1k4/8/8/8/8/r7/2R5 w - - 0 1");
    expect(ENDGAME_POSITIONS.find((item) => item.id === "philidor")?.fen)
      .toBe("4k3/8/7r/4PK2/8/8/8/R7 b - - 0 1");
  });
  it("all positions are structurally valid and have supported objectives", () => {
    expect(ENDGAME_POSITIONS).toHaveLength(10);
    for (const position of ENDGAME_POSITIONS) {
      expect(endgamePositionSchema.safeParse(position).success).toBe(true);
      expect(() => new Chess(position.fen)).not.toThrow();
    }
  });

  it("does not start with the side that is not moving in check", () => {
    for (const position of ENDGAME_POSITIONS) {
      const game = new Chess(position.fen);
      const moving = game.turn();
      const inactive = moving === "w" ? "b" : "w";
      const inactiveKing = game.board().flat().find((piece) => piece?.color === inactive && piece.type === "k");
      expect(inactiveKing, position.id).toBeDefined();
      if (inactiveKing) {
        expect(game.isAttacked(inactiveKing.square, moving), position.id).toBe(false);
      }
    }
  });

  it("places the two bishops on opposite colors", () => {
    const position = ENDGAME_POSITIONS.find((item) => item.id === "two-bishops");
    expect(position).toBeDefined();
    if (!position) return;
    const game = new Chess(position.fen);
    const bishops = game.board().flat().filter((piece) => piece?.type === "b");
    expect(bishops).toHaveLength(2);
    if (bishops[0] && bishops[1]) {
      const squareColor = (square: string) => {
        const file = square.charCodeAt(0) - 97;
        const rank = Number(square[1]) - 1;
        return (file + rank) % 2;
      };
      expect(squareColor(bishops[0].square)).not.toBe(squareColor(bishops[1].square));
    }
  });
});

describe("endgame conditions", () => {
  it("succeeds when the player checkmates in a win position", () => {
    const game = new Chess();
    game.move("e4");
    game.move("e5");
    game.move("Bc4");
    game.move("Nc6");
    game.move("Qh5");
    game.move("Nf6");
    game.move("Qxf7#");
    expect(judgeEndgameStatus({
      game,
      objective: "win",
      playerColor: "w",
      evaluationCp: 500,
    }).kind).toBe("success");
  });

  it("fails a draw in a win position", () => {
    const game = new Chess("8/8/8/8/8/8/1k6/K7 w - - 100 60");
    expect(judgeEndgameStatus({
      game,
      objective: "win",
      playerColor: "w",
    }).kind).toBe("failure");
  });

  it("fails a win position when the evaluation is equal", () => {
    const game = new Chess("7k/8/5KQ1/8/8/8/8/8 w - - 0 1");
    expect(judgeEndgameStatus({
      game,
      objective: "win",
      playerColor: "w",
      evaluationCp: 0,
    })).toEqual({ kind: "failure", reason: "valutazione-pari" });
  });

  it("succeeds on a draw in a draw position", () => {
    const game = new Chess("8/8/8/8/8/8/1k6/K7 b - - 100 60");
    expect(judgeEndgameStatus({
      game,
      objective: "draw",
      playerColor: "w",
    }).kind).toBe("success");
  });
});
