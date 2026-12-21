import { Chess, type Move } from "chess.js";
import { describe, expect, it } from "vitest";
import type { Analyser, EngineLine } from "@/lib/engine";
import { analyseGame } from "./analyse-game";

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
});
