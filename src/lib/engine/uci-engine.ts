export type EngineWorker = {
  addEventListener(type: "message", listener: (event: MessageEvent<string>) => void): void;
  addEventListener(type: "error", listener: (event: ErrorEvent) => void): void;
  removeEventListener(type: "message", listener: (event: MessageEvent<string>) => void): void;
  removeEventListener(type: "error", listener: (event: ErrorEvent) => void): void;
  postMessage(message: string): void;
  terminate(): void;
};

export type EngineSearchLimits = {
  depth?: number;
  movetime?: number;
  nodes?: number;
};

export type UciEngineOptions = {
  timeoutMs?: number;
};

export class EngineTimeoutError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "EngineTimeoutError";
  }
}

export class EngineCancelledError extends Error {
  constructor(message = "Operazione del motore annullata") {
    super(message);
    this.name = "EngineCancelledError";
  }
}

type PendingRequest = {
  generation: number;
  resolve: (value: string) => void;
  reject: (reason: Error) => void;
  timeout: ReturnType<typeof setTimeout>;
  matcher: (line: string) => boolean;
  transform: (line: string) => string;
  onLine?: (line: string) => void;
};

function assertPositiveInteger(value: number | undefined, name: string): void {
  if (value !== undefined && (!Number.isInteger(value) || value <= 0)) {
    throw new RangeError(`${name} deve essere un intero positivo`);
  }
}

function assertUciMove(move: string): void {
  if (!/^[a-h][1-8][a-h][1-8][qrbn]?$/i.test(move)) {
    throw new TypeError(`Mossa UCI non valida: ${move}`);
  }
}

export class UciEngine {
  private readonly worker: EngineWorker;
  private readonly timeoutMs: number;
  private pending: PendingRequest | null = null;
  private generation = 0;
  private closed = false;
  private stopBarrier: Promise<void> | null = null;

  constructor(worker: EngineWorker, options: UciEngineOptions = {}) {
    this.worker = worker;
    this.timeoutMs = options.timeoutMs ?? 15_000;

    this.worker.addEventListener("message", this.handleMessage);
    this.worker.addEventListener("error", this.handleError);
  }

  async initialize(): Promise<void> {
    await this.waitForLine("uci", (line) => line === "uciok");
    await this.waitForLine("isready", (line) => line === "readyok");
  }

  async setOptions(options: Readonly<Record<string, string | number | boolean>>): Promise<void> {
    for (const [name, value] of Object.entries(options)) {
      this.worker.postMessage(`setoption name ${name} value ${String(value)}`);
    }
    await this.waitForLine("isready", (line) => line === "readyok");
  }

  setPosition(moves: readonly string[]): void {
    this.assertAvailable();
    for (const move of moves) {
      assertUciMove(move);
    }
    this.worker.postMessage(
      moves.length === 0 ? "position startpos" : `position startpos moves ${moves.join(" ")}`,
    );
  }

  async go(limits: EngineSearchLimits): Promise<string> {
    if (this.stopBarrier) {
      await this.stopBarrier;
    }
    assertPositiveInteger(limits.depth, "depth");
    assertPositiveInteger(limits.movetime, "movetime");
    assertPositiveInteger(limits.nodes, "nodes");

    const commands = ["go"];
    if (limits.depth !== undefined) {
      commands.push("depth", String(limits.depth));
    }
    if (limits.movetime !== undefined) {
      commands.push("movetime", String(limits.movetime));
    }
    if (limits.nodes !== undefined) {
      commands.push("nodes", String(limits.nodes));
    }

    const bestMove = await this.waitForLine(
      commands.join(" "),
      (line) => line.startsWith("bestmove "),
      (line) => line.slice("bestmove ".length).split(/\s+/)[0] ?? "",
    );
    if (!bestMove || bestMove === "(none)") {
      throw new Error("Stockfish non ha restituito una mossa valida");
    }
    return bestMove;
  }

  async goLines(limits: EngineSearchLimits, count = 3): Promise<readonly { move: string; cp: number }[]> {
    if (this.stopBarrier) await this.stopBarrier;
    assertPositiveInteger(limits.depth, "depth");
    assertPositiveInteger(limits.movetime, "movetime");
    assertPositiveInteger(limits.nodes, "nodes");

    const lines = new Map<number, { move: string; cp: number }>();
    const commands = ["go"];
    if (limits.depth !== undefined) commands.push("depth", String(limits.depth));
    if (limits.movetime !== undefined) commands.push("movetime", String(limits.movetime));
    if (limits.nodes !== undefined) commands.push("nodes", String(limits.nodes));

    const json = await this.waitForLine(
      commands.join(" "),
      (line) => line.startsWith("bestmove "),
      () => JSON.stringify([...lines.entries()].sort(([a], [b]) => a - b).slice(0, count).map(([, value]) => value)),
      (line) => {
        if (!line.startsWith("info ")) return;
        const multipv = /^.*\bmultipv (\d+)\b/.exec(line);
        const score = /\bscore cp (-?\d+)\b/.exec(line);
        const pv = /\bpv (\S+)/.exec(line);
        if (!multipv || !score || !pv) return;
        const rank = Number(multipv[1]);
        lines.set(rank, { move: pv[1], cp: Number(score[1]) });
      },
    );
    return JSON.parse(json) as { move: string; cp: number }[];
  }

  async stop(): Promise<void> {
    if (this.closed) {
      return;
    }
    if (this.stopBarrier) {
      return this.stopBarrier;
    }
    this.cancelPending(new EngineCancelledError());
    this.worker.postMessage("stop");
    this.stopBarrier = this.waitForLine("isready", (line) => line === "readyok").then(() => undefined);
    try {
      await this.stopBarrier;
    } finally {
      this.stopBarrier = null;
    }
  }

  close(): void {
    if (this.closed) {
      return;
    }
    this.closed = true;
    this.generation += 1;
    this.cancelPending(new EngineCancelledError("Motore chiuso"));
    this.worker.removeEventListener("message", this.handleMessage);
    this.worker.removeEventListener("error", this.handleError);
    this.worker.terminate();
  }

  private assertAvailable(): void {
    if (this.closed) {
      throw new EngineCancelledError("Motore chiuso");
    }
  }

  private waitForLine(
    command: string,
    matcher: (line: string) => boolean,
    transform: (line: string) => string = (line) => line,
    onLine?: (line: string) => void,
  ): Promise<string> {
    this.assertAvailable();
    if (this.pending) {
      this.cancelPending(new EngineCancelledError("Richiesta sostituita"));
    }

    const generation = this.generation;
    return new Promise((resolve, reject) => {
      const timeout = setTimeout(() => {
        if (this.pending?.generation !== generation) {
          return;
        }
        this.cancelPending(new EngineTimeoutError(`Stockfish non ha risposto a "${command}"`));
      }, this.timeoutMs);

      this.pending = {
        generation,
        matcher,
        reject,
        resolve,
        timeout,
        transform,
        onLine,
      };
      this.worker.postMessage(command);
    });
  }

  private cancelPending(error: Error): void {
    const pending = this.pending;
    if (!pending) {
      return;
    }
    clearTimeout(pending.timeout);
    this.pending = null;
    this.generation += 1;
    pending.reject(error);
  }

  private readonly handleMessage = (event: MessageEvent<string>) => {
    const pending = this.pending;
    if (!pending || pending.generation !== this.generation) {
      return;
    }

    const line = typeof event.data === "string" ? event.data.trim() : "";
    pending.onLine?.(line);
    if (!pending.matcher(line)) {
      return;
    }

    clearTimeout(pending.timeout);
    this.pending = null;
    pending.resolve(pending.transform(line));
  };

  private readonly handleError = (event: ErrorEvent) => {
    const message = event.message || "Errore del worker Stockfish";
    this.cancelPending(new Error(message));
  };
}
