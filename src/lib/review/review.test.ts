import { Chess } from "chess.js";
import { describe, expect, it } from "vitest";
import { getOpening } from "@/lib/chess";
import type { Analyser, EngineLine } from "@/lib/engine";
import { parseInfoLine } from "@/lib/engine";
import { analysePly, buildReviews, deriveThreatArrow, judgeTrialMove, plyKey, type AnalysisCache, type PlyAnalysis } from "./review";

/** Motore finto: restituisce linee prestabilite per FEN, e conta le chiamate. */
class FakeEngine implements Analyser {
  calls: string[] = [];
  constructor(private readonly table: Record<string, EngineLine[]>) {}
  async analyse(fen: string): Promise<EngineLine[]> {
    this.calls.push(fen);
    return this.table[fen] ?? [{ move: "e2e4", cp: 0, depth: 12 }];
  }
}

async function analyseAll(engine: Analyser, sans: string[]) {
  const game = new Chess();
  const moves = sans.map((san) => game.move(san));
  const cache: AnalysisCache = new Map();
  const analyses: Record<string, PlyAnalysis> = {};
  for (const [index, move] of moves.entries()) {
    analyses[plyKey(index, move)] = await analysePly(engine, move, cache);
  }
  return { moves, analyses };
}

describe("deriveThreatArrow", () => {
  it("returns the opponent's principal move after a blunder", () => {
    const analysis: PlyAnalysis = {
      before: [],
      after: [{ move: "c6d5", cp: 300, depth: 12 }],
      terminal: null,
    };
    expect(deriveThreatArrow(analysis, "blunder", 0.35)).toEqual({
      startSquare: "c6",
      endSquare: "d5",
    });
  });

  it("returns null for book, weak losses and missing lines", () => {
    const analysis: PlyAnalysis = {
      before: [],
      after: [],
      terminal: null,
    };
    expect(deriveThreatArrow(analysis, "book", 0.5)).toBeNull();
    expect(deriveThreatArrow(analysis, "mistake", 0.05)).toBeNull();
    expect(deriveThreatArrow(analysis, "blunder", 0.35)).toBeNull();
  });
});

describe("parseInfoLine", () => {
  it("legge punteggio, profondità e prima mossa", () => {
    const line = "info depth 12 seldepth 21 multipv 2 score cp 23 nodes 47403 pv b1c3 b8c6 g1f3";
    expect(parseInfoLine(line)).toEqual({ index: 2, line: { move: "b1c3", cp: 23, depth: 12 } });
  });
  it("legge i matti", () => {
    expect(parseInfoLine("info depth 5 multipv 1 score mate -2 pv h5f7")?.line).toMatchObject({ mate: -2 });
  });
  it("ignora righe senza punteggio o con bound", () => {
    expect(parseInfoLine("info string NNUE evaluation using nn.nnue")).toBeNull();
    expect(parseInfoLine("info depth 3 score cp 10 lowerbound pv e2e4")).toBeNull();
    expect(parseInfoLine("bestmove e2e4")).toBeNull();
  });
});

describe("analysePly", () => {
  it("non analizza due volte la stessa posizione", async () => {
    const engine = new FakeEngine({});
    await analyseAll(engine, ["e4", "e5", "Nf3"]);
    // 4 posizioni distinte: iniziale + dopo ognuna delle 3 mosse
    expect(engine.calls).toHaveLength(4);
    expect(new Set(engine.calls).size).toBe(4);
  });

  it("riprova dopo un errore del motore", async () => {
    let fail = true;
    const engine: Analyser = {
      analyse: async () => {
        if (fail) throw new Error("boom");
        return [{ move: "e2e4", cp: 0, depth: 12 }];
      },
    };
    const game = new Chess();
    const move = game.move("e4");
    const cache: AnalysisCache = new Map();
    await expect(analysePly(engine, move, cache)).rejects.toThrow("boom");
    fail = false;
    await expect(analysePly(engine, move, cache)).resolves.toBeTruthy();
  });
});

describe("buildReviews", () => {
  it("la mossa uguale a quella del motore è 'migliore' (o 'libro' in apertura)", async () => {
    const { moves, analyses } = await analyseAll(new FakeEngine({}), ["e4"]);
    const [review] = buildReviews(moves, analyses, 1500, null);
    expect(review?.rank).toBe("book");
  });

  it("un errore grave fuori teoria viene riconosciuto e propone la migliore", async () => {
    const game = new Chess();
    const afterA4 = game.fen();
    game.move("a4");
    const table = {
      [afterA4]: [{ move: "e2e4", cp: 30, depth: 12 }, { move: "d2d4", cp: 20, depth: 12 }],
      [game.fen()]: [{ move: "d7d5", cp: 900, depth: 12 }],
    };
    const { moves, analyses } = await analyseAll(new FakeEngine(table), ["a4"]);
    const [review] = buildReviews(moves, analyses, 1500, null);
    expect(review?.rank).toBe("blunder");
    expect(review?.bestSan).toBe("e4");
    expect(review?.loss).toBeGreaterThan(0.2);
  });

  it("restituisce null per le semimosse non ancora analizzate", async () => {
    const game = new Chess();
    const moves = [game.move("e4")];
    expect(buildReviews(moves, {}, 1500, null)).toEqual([null]);
  });

  it("riporta l'avanzamento e la deviazione dal repertorio", async () => {
    const { moves, analyses } = await analyseAll(new FakeEngine({}), ["e4", "e5", "Nf3", "Nc6", "Bc4"]);
    const reviews = buildReviews(moves, analyses, 1500, getOpening("ruy-lopez"));
    expect(reviews[0]?.repertoire).toMatchObject({ kind: "line", step: 1, next: "e5" });
    expect(reviews[4]?.repertoire).toEqual({ kind: "deviation", who: "you", expected: "Bb5" });
  });
});

describe("judgeTrialMove", () => {
  const bestLine: EngineLine = { move: "e2e4", cp: 30, depth: 12 };

  it("marks the engine best move as excellent", () => {
    expect(judgeTrialMove({
      elo: 1500,
      bestLine,
      candidateUci: "e2e4",
      candidateAnalysis: { before: [bestLine], after: [], terminal: null },
    })).toBe("Ottimo");
  });

  it("marks a negligible loss as a good alternative", () => {
    expect(judgeTrialMove({
      elo: 1500,
      bestLine,
      candidateUci: "d2d4",
      candidateAnalysis: {
        before: [{ move: "d2d4", cp: 29, depth: 12 }],
        after: [{ move: "d7d5", cp: -29, depth: 12 }],
        terminal: null,
      },
    })).toBe("Buona alternativa");
  });

  it("marks a serious loss as not yet", () => {
    expect(judgeTrialMove({
      elo: 1500,
      bestLine,
      candidateUci: "a2a4",
      candidateAnalysis: {
        before: [{ move: "a2a4", cp: -200, depth: 12 }],
        after: [{ move: "d7d5", cp: 200, depth: 12 }],
        terminal: null,
      },
    })).toBe("Non ancora");
  });
});
