import { Chess, type Move } from "chess.js";
import { describe, expect, it } from "vitest";
import type { Analyser, EngineLine } from "@/lib/engine";
import { analyseGame, getMissingPlyIndexes } from "./analyse-game";
import { plyKey, type PlyAnalysis } from "@/lib/review";

function moves(): Move[] {
  const chess = new Chess();
  return [
    chess.move("e4"),
    chess.move("e5"),
    chess.move("Nf3"),
  ];
}

describe("analyseGame", () => {
  it("analyses sequentially and caches repeated FENs", async () => {
    const calls: string[] = [];
    const engine: Analyser = {
      analyse: async (fen) => {
        calls.push(fen);
        return [{ move: "e2e4", depth: 12, cp: 20 }] satisfies EngineLine[];
      },
    };
    const seen: number[] = [];
    const result = await analyseGame({
      engine,
      moves: moves(),
      cache: new Map(),
      signal: new AbortController().signal,
      onPly: (index) => seen.push(index),
    });
    expect(result).toBe("done");
    expect(seen).toEqual([0, 1, 2]);
    expect(calls.length).toBeLessThanOrEqual(4);
  });

  it("stops after cancellation", async () => {
    const controller = new AbortController();
    let calls = 0;
    const engine: Analyser = {
      analyse: async () => {
        calls += 1;
        controller.abort();
        return [{ move: "e2e4", depth: 12, cp: 20 }];
      },
    };
    const result = await analyseGame({
      engine,
      moves: moves(),
      cache: new Map(),
      signal: controller.signal,
      onPly: () => undefined,
    });
    expect(result).toBe("cancelled");
    expect(calls).toBeLessThanOrEqual(2);
  });

  it("propagates engine errors", async () => {
    const engine: Analyser = {
      analyse: async () => {
        throw new Error("engine failed");
      },
    };
    await expect(analyseGame({
      engine,
      moves: moves(),
      cache: new Map(),
      signal: new AbortController().signal,
      onPly: () => undefined,
    })).rejects.toThrow("engine failed");
  });

  it("resumes only missing plies", async () => {
    const gameMoves = moves();
    const existing = {
      before: [{ move: "e2e4", depth: 12, cp: 20 }],
      after: [{ move: "e7e5", depth: 12, cp: -20 }],
      terminal: null,
    } satisfies PlyAnalysis;
    const initialAnalyses = { [plyKey(0, gameMoves[0])]: existing };
    expect(getMissingPlyIndexes(gameMoves, initialAnalyses)).toEqual([1, 2]);

    let calls = 0;
    const seen: number[] = [];
    const engine: Analyser = {
      analyse: async () => {
        calls += 1;
        return [{ move: "e2e4", depth: 12, cp: 20 }];
      },
    };
    await analyseGame({
      engine,
      moves: gameMoves,
      cache: new Map(),
      signal: new AbortController().signal,
      initialAnalyses,
      onPly: (index) => seen.push(index),
    });
    expect(seen).toEqual([1, 2]);
    expect(calls).toBeGreaterThan(0);
  });
});
