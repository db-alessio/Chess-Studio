import { Chess } from "chess.js";
import { describe, expect, it } from "vitest";
import {
  exchangeGain,
  isFork,
  isRecapture,
  isRetreat,
  isSacrifice,
  isTrickyMove,
  threatensMate,
  uciToMove,
} from "./index";

function play(...sans: string[]) {
  const game = new Chess();
  const moves = sans.map((san) => game.move(san));
  return { game, moves, last: moves[moves.length - 1]! };
}

describe("exchangeGain", () => {
  it("cattura gratis", () => {
    expect(exchangeGain(9, [1], [])).toBe(9);
  });
  it("pedone contro pedone difeso: pari", () => {
    expect(exchangeGain(1, [1], [1])).toBe(0);
  });
  it("donna contro pedone difeso: non conviene", () => {
    expect(exchangeGain(1, [9], [1])).toBe(0);
  });
  it("sceglie l'attaccante più debole", () => {
    expect(exchangeGain(5, [9, 3], [])).toBe(5);
  });
});

describe("isSacrifice", () => {
  it("donna data per un pedone difeso dal re", () => {
    const game = new Chess("4k3/3p4/8/8/8/8/8/3QK3 w - - 0 1");
    expect(isSacrifice(game.move("Qxd7+"), 1500)).toBe(true);
  });

  it("cavallo per pedone: sacrificio per i livelli bassi, non per i forti", () => {
    const { last } = play("e4", "e5", "Nf3", "Nc6", "Bc4", "Nf6", "Ng5", "d5", "exd5", "Nxd5", "Nxf7");
    expect(isSacrifice(last, 1500)).toBe(true);
    expect(isSacrifice(last, 2400)).toBe(false);
  });

  it("non segnala mosse normali né scambi alla pari", () => {
    expect(isSacrifice(play("Nf3").last, 1500)).toBe(false);
    expect(isSacrifice(play("e4", "d5", "exd5").last, 1500)).toBe(false);
  });
});

describe("isFork", () => {
  it("cavallo che attacca re e torre", () => {
    const game = new Chess("r3k3/8/8/3N4/8/8/8/4K3 w - - 0 1");
    expect(isFork(game.move("Nc7+"))).toBe(true);
  });
  it("non è forchetta se il pezzo si prende gratis", () => {
    const game = new Chess("r3k3/8/1b6/3N4/8/8/8/4K3 w - - 0 1");
    expect(isFork(game.move("Nc7+"))).toBe(false);
  });
  it("mosse normali no", () => {
    expect(isFork(play("e4").last)).toBe(false);
  });
});

describe("threatensMate", () => {
  it("Alfiere c4 minaccia Dxf7#", () => {
    expect(threatensMate(play("e4", "e5", "Qh5", "Nc6", "Bc4").last)).toBe(true);
  });
  it("l'apertura normale no", () => {
    expect(threatensMate(play("e4").last)).toBe(false);
  });
});

describe("isRetreat / isRecapture", () => {
  it("riconosce la ritirata", () => {
    expect(isRetreat(play("Nf3", "Nf6", "Ng1").last)).toBe(true);
    expect(isRetreat(play("Nf3").last)).toBe(false);
  });
  it("riconosce la ripresa semplice", () => {
    const { moves } = play("e4", "d5", "exd5", "Qxd5");
    expect(isRecapture(moves[3]!, moves[2])).toBe(true);
    expect(isRecapture(moves[2]!, moves[1])).toBe(false);
  });
});

describe("isTrickyMove", () => {
  const line = play("e4", "e5", "Nf3", "Nc6", "Bc4", "Nf6", "Ng5", "d5", "exd5", "Nxd5", "Nxf7");
  const previous = line.moves[line.moves.length - 2];

  it("sacrificio quando la migliore non è una minaccia", () => {
    expect(isTrickyMove(line.last, previous, null, 1500)).toBe(true);
  });
  it("non se la migliore è dello stesso tipo", () => {
    expect(isTrickyMove(line.last, previous, line.last, 1500)).toBe(false);
  });
  it("non per mosse tranquille", () => {
    expect(isTrickyMove(play("e4").last, undefined, null, 1500)).toBe(false);
  });
});

describe("uciToMove", () => {
  it("converte una mossa legale", () => {
    expect(uciToMove(new Chess().fen(), "e2e4")?.san).toBe("e4");
  });
  it("rifiuta mosse illegali o malformate", () => {
    expect(uciToMove(new Chess().fen(), "e2e5")).toBeNull();
    expect(uciToMove(new Chess().fen(), "zz")).toBeNull();
  });
});
