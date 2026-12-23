import { Chess } from "chess.js";
import { describe, expect, it } from "vitest";
import { ENDGAME_POSITIONS, endgamePositionSchema, judgeEndgameStatus } from "./endgames";

describe("endgame positions", () => {
  it("all positions are structurally valid and have supported objectives", () => {
    expect(ENDGAME_POSITIONS).toHaveLength(10);
    for (const position of ENDGAME_POSITIONS) {
      expect(endgamePositionSchema.safeParse(position).success).toBe(true);
      expect(() => new Chess(position.fen)).not.toThrow();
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
