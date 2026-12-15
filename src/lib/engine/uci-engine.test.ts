import { describe, expect, it, vi } from "vitest";
import {
  EngineCancelledError,
  EngineTimeoutError,
  UciEngine,
  type EngineWorker,
} from "./uci-engine";

class FakeWorker implements EngineWorker {
  readonly messages: string[] = [];
  readonly listeners = {
    message: new Set<(event: MessageEvent<string>) => void>(),
    error: new Set<(event: ErrorEvent) => void>(),
  };
  terminated = false;

  addEventListener(type: "message", listener: (event: MessageEvent<string>) => void): void;
  addEventListener(type: "error", listener: (event: ErrorEvent) => void): void;
  addEventListener(
    type: "message" | "error",
    listener:
      | ((event: MessageEvent<string>) => void)
      | ((event: ErrorEvent) => void),
  ): void {
    if (type === "message") {
      this.listeners.message.add(listener as (event: MessageEvent<string>) => void);
    } else {
      this.listeners.error.add(listener as (event: ErrorEvent) => void);
    }
  }

  removeEventListener(type: "message", listener: (event: MessageEvent<string>) => void): void;
  removeEventListener(type: "error", listener: (event: ErrorEvent) => void): void;
  removeEventListener(
    type: "message" | "error",
    listener:
      | ((event: MessageEvent<string>) => void)
      | ((event: ErrorEvent) => void),
  ): void {
    if (type === "message") {
      this.listeners.message.delete(listener as (event: MessageEvent<string>) => void);
    } else {
      this.listeners.error.delete(listener as (event: ErrorEvent) => void);
    }
  }

  postMessage(message: string): void {
    this.messages.push(message);
  }

  terminate(): void {
    this.terminated = true;
  }

  emit(line: string): void {
    for (const listener of this.listeners.message) {
      listener({ data: line } as MessageEvent<string>);
    }
  }

  emitError(message: string): void {
    for (const listener of this.listeners.error) {
      listener({ message } as ErrorEvent);
    }
  }
}

describe("UciEngine", () => {
  it("initializes, configures options and searches a position", async () => {
    const worker = new FakeWorker();
    const engine = new UciEngine(worker);

    const initialized = engine.initialize();
    worker.emit("uciok");
    await Promise.resolve();
    worker.emit("readyok");
    await initialized;

    const configured = engine.setOptions({ "UCI_LimitStrength": true, "Skill Level": 4 });
    worker.emit("readyok");
    await configured;

    engine.setPosition(["e2e4", "e7e5"]);
    const searched = engine.go({ depth: 8, movetime: 500 });
    worker.emit("info depth 8");
    worker.emit("bestmove g8f6 ponder e2e4");

    await expect(searched).resolves.toBe("g8f6");
    expect(worker.messages).toEqual([
      "uci",
      "isready",
      "setoption name UCI_LimitStrength value true",
      "setoption name Skill Level value 4",
      "isready",
      "position startpos moves e2e4 e7e5",
      "go depth 8 movetime 500",
    ]);
  });

  it("does not apply a stale bestmove after stop", async () => {
    const worker = new FakeWorker();
    const engine = new UciEngine(worker);
    const searched = engine.go({ depth: 10 });
    const rejection = expect(searched).rejects.toBeInstanceOf(EngineCancelledError);

    const stopping = engine.stop();
    worker.emit("bestmove e2e4");
    worker.emit("readyok");

    await stopping;
    await rejection;
    expect(worker.messages).toEqual(["go depth 10", "stop", "isready"]);
  });

  it("ignores an old bestmove after a new search starts", async () => {
    const worker = new FakeWorker();
    const engine = new UciEngine(worker);
    const oldSearch = engine.go({ depth: 10 });
    const oldRejection = expect(oldSearch).rejects.toBeInstanceOf(EngineCancelledError);

    const stopping = engine.stop();
    worker.emit("bestmove e2e4");
    worker.emit("readyok");
    await stopping;
    await oldRejection;

    const newSearch = engine.go({ depth: 12 });
    worker.emit("bestmove d2d4");

    await expect(newSearch).resolves.toBe("d2d4");
  });

  it("rejects with a timeout", async () => {
    vi.useFakeTimers();
    const worker = new FakeWorker();
    const engine = new UciEngine(worker, { timeoutMs: 100 });
    const searched = engine.go({ depth: 10 });
    const rejection = expect(searched).rejects.toBeInstanceOf(EngineTimeoutError);

    await vi.advanceTimersByTimeAsync(100);

    await rejection;
    vi.useRealTimers();
  });

  it("reports worker errors and closes cleanly", async () => {
    const worker = new FakeWorker();
    const engine = new UciEngine(worker);
    const searched = engine.go({ depth: 10 });

    worker.emitError("worker failed");

    await expect(searched).rejects.toThrow("worker failed");
    engine.close();
    expect(worker.terminated).toBe(true);
  });
});
