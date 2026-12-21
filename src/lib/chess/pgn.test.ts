import { describe, expect, it } from "vitest";
import { Chess } from "chess.js";
import { buildPgn, parsePgn, PGN_MAX_CHARS } from "./pgn";

describe("PGN", () => {
  it("round trips built PGN", () => {
    const text = buildPgn({
      moves: [
        { from: "f2", to: "f3" },
        { from: "e7", to: "e5" },
        { from: "g2", to: "g4" },
        { from: "d8", to: "h4" },
      ],
      white: "Giocatore 1",
      black: "Giocatore 2",
      result: "0-1",
      date: "2026.12.21",
    });
    const parsed = parsePgn(text);
    expect(parsed.ok).toBe(true);
    if (parsed.ok) {
      expect(parsed.moves.map((move) => move.san)).toEqual(["f3", "e5", "g4", "Qh4#"]);
      expect(parsed.headers.White).toBe("Giocatore 1");
      expect(parsed.result).toBe("0-1");
    }
  });

  it("parses headers and supports *", () => {
    const parsed = parsePgn('[Event "Test"]\n[White "A"]\n[Black "B"]\n[Result "*"]\n\n1. e4 *');
    expect(parsed.ok).toBe(true);
    if (parsed.ok) expect(parsed.result).toBe("*");
  });

  it("rejects illegal, empty, too-long and no-moves PGN", () => {
    const empty = parsePgn("");
    const whitespace = parsePgn(" ".repeat(2));
    const tooLong = parsePgn("x".repeat(PGN_MAX_CHARS + 1));
    const illegal = parsePgn("1. e4 Qz9");
    const noMoves = parsePgn('[Result "*"]\n\n*');
    expect(!empty.ok && empty.reason).toBe("empty");
    expect(!whitespace.ok && whitespace.reason).toBe("empty");
    expect(!tooLong.ok && tooLong.reason).toBe("too-long");
    expect(!illegal.ok && illegal.reason).toBe("illegal");
    expect(!noMoves.ok && noMoves.reason).toBe("no-moves");
  });

  it("supports an initial FEN", () => {
    const fen = "8/8/8/8/8/8/4P3/4K2k w - - 0 1";
    const parsed = parsePgn(`[SetUp "1"]\n[FEN "${fen}"]\n\n1. e3 *`);
    expect(parsed.ok).toBe(true);
  });

  it("rejects too many plies", () => {
    const chess = new Chess();
    const moves: string[] = [];
    for (let index = 0; index < 401; index += 1) {
      const options = chess.moves();
      const move = options[0];
      if (!move) break;
      chess.move(move);
      moves.push(move);
    }
    const text = moves.map((move, index) => `${index % 2 === 0 ? `${Math.floor(index / 2) + 1}. ` : ""}${move}`).join(" ");
    const parsed = parsePgn(text);
    expect(!parsed.ok && parsed.reason).toBe("too-many-moves");
  });
});
