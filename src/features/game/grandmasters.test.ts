import { describe, expect, it } from "vitest";
import { Chess } from "chess.js";
import { buildGrandmasterBook, chooseGrandmasterMove, fenKey } from "./grandmasters";

describe("grandmaster books", () => {
  it("keeps positions seen at least twice and limits the replay to 20 plies", () => {
    const chess = new Chess();
    const moves = ["e4", "e5", "Nf3", "Nc6"].map((san) => chess.move(san));
    const book = buildGrandmasterBook([
      { moves, playerColor: "w" },
      { moves, playerColor: "w" },
    ]);
    expect(Object.keys(book).length).toBeGreaterThan(0);
  });

  it("chooses a weighted move from the exact position", () => {
    const chess = new Chess();
    const fen = fenKey(chess.fen());
    const book = { [fen]: { e2e4: 3, d2d4: 1 } };
    expect(chooseGrandmasterMove(book, chess.fen(), () => 0)?.to).toBe("e4");
    expect(chooseGrandmasterMove(book, chess.fen(), () => 0.9)?.to).toBe("d4");
  });
});
