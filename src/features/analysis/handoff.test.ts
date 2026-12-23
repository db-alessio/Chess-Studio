import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { saveGameForAnalysis, takeGameForAnalysis } from "./handoff";

describe("analysis handoff", () => {
  const storage = new Map<string, string>();

  beforeEach(() => {
    storage.clear();
    vi.stubGlobal("sessionStorage", {
      getItem(key: string) {
        return storage.get(key) ?? null;
      },
      setItem(key: string, value: string) {
        storage.set(key, value);
      },
      removeItem(key: string) {
        storage.delete(key);
      },
    });
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it("uses the handoff moment instead of the game date", () => {
    const handedOffAt = 1_700_000_000_000;
    vi.spyOn(Date, "now").mockReturnValue(handedOffAt);

    saveGameForAnalysis({
      pgn: "1. e4 e5",
      whiteName: "Bianco",
      blackName: "Nero",
      client_game_id: "550e8400-e29b-41d4-a716-446655440000",
    });

    expect(takeGameForAnalysis()).toMatchObject({
      pgn: "1. e4 e5",
      createdAt: handedOffAt,
      client_game_id: "550e8400-e29b-41d4-a716-446655440000",
    });
  });

  it("expires an analysis handoff after ten minutes", () => {
    let now = 1_700_000_000_000;
    vi.spyOn(Date, "now").mockImplementation(() => now);

    saveGameForAnalysis({
      pgn: "1. e4 e5",
      whiteName: "Bianco",
      blackName: "Nero",
    });

    now += 10 * 60 * 1000 + 1;
    expect(takeGameForAnalysis()).toBeNull();
  });
});
