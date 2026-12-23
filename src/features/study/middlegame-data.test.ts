import { Chess } from "chess.js";
import { describe, expect, it } from "vitest";
import { MIDDLEGAME_THEMES } from "./middlegame-data";

describe("middlegame data", () => {
  it("contains six themes with two positions each", () => {
    expect(MIDDLEGAME_THEMES).toHaveLength(6);
    for (const theme of MIDDLEGAME_THEMES) {
      expect(theme.positions).toHaveLength(2);
    }
  });

  it("has legal FENs and legal UCI solutions", () => {
    for (const theme of MIDDLEGAME_THEMES) {
      for (const position of theme.positions) {
        let game: Chess;
        try {
          game = new Chess(position.fen);
        } catch {
          throw new Error(`FEN illegale: ${theme.id}/${position.id}`);
        }
        const legal = game.moves({ verbose: true }).some(
          (move) => `${move.from}${move.to}${move.promotion ?? ""}` === position.solution,
        );
        expect(legal, `${theme.id}/${position.id}: ${position.solution}`).toBe(true);
      }
    }
  });
});
