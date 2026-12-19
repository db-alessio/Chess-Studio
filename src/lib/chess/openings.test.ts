import { Chess } from "chess.js";
import { describe, expect, it } from "vitest";
import { OPENINGS, getOpening, getRepertoireNote, isBookSequence } from "./index";

describe("OPENINGS", () => {
  it("ogni linea è legale e gli id sono unici", () => {
    expect(new Set(OPENINGS.map((o) => o.id)).size).toBe(OPENINGS.length);
    for (const opening of OPENINGS) {
      const game = new Chess();
      for (const san of opening.moves) {
        expect(() => game.move(san), `${opening.id}: ${san}`).not.toThrow();
      }
    }
  });
});

describe("isBookSequence", () => {
  it("accetta prefissi di linee note, anche con simboli di scacco", () => {
    expect(isBookSequence(["e4", "e5", "Nf3"])).toBe(true);
    expect(isBookSequence(["d4", "Nf6", "c4", "e6", "Nc3", "Bb4"])).toBe(true);
    expect(isBookSequence(["e4", "e5", "Nf3", "Nc6", "Bc4", "Bc5", "c3", "Nf6", "d4", "exd4", "cxd4", "Bb4+"])).toBe(true);
  });
  it("rifiuta sequenze fuori teoria", () => {
    expect(isBookSequence(["a4", "h5"])).toBe(false);
    expect(isBookSequence([])).toBe(false);
  });
});

describe("getRepertoireNote", () => {
  const ruy = getOpening("ruy-lopez")!;

  it("segue la linea e indica la prossima mossa", () => {
    expect(getRepertoireNote(ruy, ["e4"])).toEqual({ kind: "line", step: 1, total: 16, next: "e5" });
  });

  it("segnala la deviazione dell'avversario", () => {
    expect(getRepertoireNote(ruy, ["e4", "c5"])).toEqual({ kind: "deviation", who: "opponent", expected: "e5" });
  });

  it("segnala la deviazione di chi gioca l'apertura", () => {
    expect(getRepertoireNote(ruy, ["e4", "e5", "Nf3", "Nc6", "Bc4"])).toEqual({
      kind: "deviation",
      who: "you",
      expected: "Bb5",
    });
  });

  it("tace dopo la deviazione e oltre la fine della linea", () => {
    expect(getRepertoireNote(ruy, ["e4", "c5", "Nf3"])).toBeNull();
    expect(getRepertoireNote(ruy, [...ruy.moves])).toEqual({ kind: "line", step: 16, total: 16, next: null });
    expect(getRepertoireNote(ruy, [...ruy.moves, "Nbd7"])).toBeNull();
  });

  it("la deviazione del Nero in una linea del Nero è 'you'", () => {
    const sicilian = getOpening("sicilian-najdorf")!;
    expect(getRepertoireNote(sicilian, ["e4", "e5"])).toEqual({ kind: "deviation", who: "you", expected: "c5" });
  });
});
