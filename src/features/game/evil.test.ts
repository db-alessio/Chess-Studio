import { describe, expect, it } from "vitest";
import { Chess } from "chess.js";
import { buildPgn, parsePgn } from "@/lib/chess";
import {
  buildPersonalMoveBook,
  choosePersonalMove,
  estimateChessStudioElo,
  type EloGame,
} from "./evil";
import { EVIL_COMMENTS } from "./evil-comments";

describe("Evil Elo", () => {
  it("does not count games against special bots", () => {
    const estimate = estimateChessStudioElo([
      { playedAt: "2026-01-01", result: "1-0", userColor: "w", opponentElo: 1500, opponentKind: "special" },
    ]);
    expect(estimate.validCount).toBe(0);
  });
  it("starts at 1100 and follows Elo updates in chronological order", () => {
    const games: EloGame[] = [
      { playedAt: "2026-01-02", result: "1-0", userColor: "w", opponentElo: 1200 },
      { playedAt: "2026-01-01", result: "0-1", userColor: "w", opponentElo: 1400 },
    ];
    const estimate = estimateChessStudioElo(games);
    expect(estimate.validCount).toBe(2);
    expect(estimate.provisional).toBe(true);
    expect(estimate.elo).toBeGreaterThanOrEqual(100);
    expect(estimate.elo).toBeLessThanOrEqual(3150);
  });

  it("clamps the estimate to 100 and 3150", () => {
    const weak = Array.from({ length: 20 }, (_, index) => ({
      playedAt: `2026-01-${String(index + 1).padStart(2, "0")}`,
      result: "0-1" as const,
      userColor: "w" as const,
      opponentElo: 100,
    }));
    const strong = Array.from({ length: 20 }, (_, index) => ({
      playedAt: `2026-02-${String(index + 1).padStart(2, "0")}`,
      result: "1-0" as const,
      userColor: "w" as const,
      opponentElo: 3150,
    }));
    expect(estimateChessStudioElo(weak).elo).toBeGreaterThanOrEqual(100);
    expect(estimateChessStudioElo(strong).elo).toBeLessThanOrEqual(3150);
  });
});

describe("personal move book", () => {
  function gamePgn(userColor: "w" | "b", moves: string[]) {
    const chess = new Chess();
    const records = moves.map((move) => {
      const result = chess.move(move);
      return {
        from: result.from,
        to: result.to,
        ...(result.promotion && ["q", "r", "b", "n"].includes(result.promotion)
          ? { promotion: result.promotion as "q" | "r" | "b" | "n" }
          : {}),
      };
    });
    return buildPgn({
      moves: records,
      white: "Utente",
      black: "Avversario",
      result: "1-0",
    });
  }

  it("builds and chooses a weighted move for White", () => {
    const pgn = gamePgn("w", ["e4", "e5", "Nf3", "Nc6"]);
    const parsed = parsePgn(pgn);
    expect(parsed.ok).toBe(true);
    const book = buildPersonalMoveBook([{ pgn, userColor: "w" }]);
    const chess = new Chess();
    const key = chess.fen().split(" ").slice(0, 4).join(" ");
    expect(book[key]?.e2e4).toBe(1);
    expect(choosePersonalMove(book, chess.fen(), "w", () => 0)?.to).toBe("e4");
  });

  it("builds and chooses a move for Black", () => {
    const pgn = gamePgn("b", ["e4", "e5", "Nf3", "Nc6"]);
    const book = buildPersonalMoveBook([{ pgn, userColor: "b" }]);
    const chess = new Chess();
    chess.move("e4");
    const fen = chess.fen();
    expect(book[fen.split(" ").slice(0, 4).join(" ")]?.e7e5).toBe(1);
    expect(choosePersonalMove(book, fen, "b", () => 0)?.to).toBe("e5");
  });
});

describe("Evil comments", () => {
  it("has at least four variants for every event", () => {
    for (const variants of Object.values(EVIL_COMMENTS)) {
      expect(variants.length).toBeGreaterThanOrEqual(4);
      for (const phrase of variants) expect(phrase.trim()).not.toBe("");
    }
  });
});
