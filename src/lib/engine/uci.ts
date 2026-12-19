export interface EngineLine {
  /** Prima mossa della variante, in notazione UCI (es. "e2e4"). */
  move: string;
  /** Valutazione in centipawn dal punto di vista di chi muove. */
  cp?: number;
  /** Matto in N (negativo = subisce matto), dal punto di vista di chi muove. */
  mate?: number;
  depth: number;
}

export interface AnalyseOptions {
  depth?: number;
  multiPv?: number;
}

/** Qualunque cosa sappia analizzare una posizione: il Worker reale o un finto nei test. */
export interface Analyser {
  analyse(fen: string, options?: AnalyseOptions): Promise<EngineLine[]>;
}

export type EngineWorker = {
  onmessage: ((event: MessageEvent<string>) => void) | null;
  onerror: ((event: ErrorEvent) => void) | null;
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

/** Interpreta una riga "info ..." di UCI. Ignora le righe senza punteggio o con bound. */
export function parseInfoLine(line: string): { index: number; line: EngineLine } | null {
  if (!line.startsWith("info") || /lowerbound|upperbound/.test(line)) return null;
  const score = /score (cp|mate) (-?\d+)/.exec(line);
  const pv = / pv (\S+)/.exec(line);
  if (!score || !pv) return null;
  const depth = Number(/depth (\d+)/.exec(line)?.[1] ?? 0);
  const index = Number(/multipv (\d+)/.exec(line)?.[1] ?? 1);
  const value = Number(score[2]);
  return {
    index,
    line: {
      move: pv[1] ?? "",
      depth,
      ...(score[1] === "cp" ? { cp: value } : { mate: value }),
    },
  };
}

/** Wrapper UCI su Stockfish WASM in un Web Worker. Le analisi sono messe in coda. */
export class UciEngine implements Analyser {
  private worker: EngineWorker | null = null;
  private booted: Promise<void> | null = null;
  private tail: Promise<unknown> = Promise.resolve();
  private lineListener: ((line: string) => void) | null = null;
  private rejectActive: ((error: Error) => void) | null = null;
  private disposed = false;
  private readonly timeoutMs: number;
  private readonly scriptUrl: string;

  constructor(workerOrScriptUrl: string | EngineWorker = "/stockfish/stockfish.js", options: UciEngineOptions = {}) {
    this.timeoutMs = options.timeoutMs ?? 30_000;
    if (typeof workerOrScriptUrl === "string") {
      this.scriptUrl = workerOrScriptUrl;
    } else {
      this.worker = workerOrScriptUrl;
      this.scriptUrl = "/stockfish/stockfish.js";
      this.worker.onmessage = (event) => this.lineListener?.(String(event.data));
      this.worker.onerror = (event) => {
        this.rejectActive?.(new Error(event.message || "Errore del motore"));
      };
    }
  }

  private exchange(
    commands: string[],
    done: (line: string) => boolean,
    onLine?: (line: string) => void,
    timeoutMs = 30_000,
  ): Promise<void> {
    return new Promise<void>((resolve, reject) => {
      const worker = this.worker;
      if (!worker) {
        reject(new Error("Motore non avviato"));
        return;
      }
      const finish = (error?: Error) => {
        clearTimeout(timer);
        this.lineListener = null;
        this.rejectActive = null;
        if (error) reject(error);
        else resolve();
      };
      const timer = setTimeout(() => {
        worker.postMessage("stop");
        finish(new Error("Timeout del motore"));
      }, timeoutMs);
      this.rejectActive = finish;
      this.lineListener = (line) => {
        onLine?.(line);
        if (done(line)) finish();
      };
      for (const command of commands) worker.postMessage(command);
    });
  }

  private boot(): Promise<void> {
    if (!this.booted) {
      this.booted = (async () => {
        if (!this.worker) {
          const worker = new Worker(this.scriptUrl);
          this.worker = worker;
          worker.onmessage = (event) => this.lineListener?.(String(event.data));
          worker.onerror = (event) => {
            this.rejectActive?.(new Error(event.message || "Errore del motore"));
          };
        }
        await this.exchange(["uci"], (l) => l.startsWith("uciok"));
        await this.exchange(
          ["setoption name Threads value 1", "setoption name Hash value 16", "isready"],
          (l) => l === "readyok",
        );
      })();
    }
    return this.booted;
  }

  analyse(fen: string, { depth = 12, multiPv = 2 }: AnalyseOptions = {}): Promise<EngineLine[]> {
    const run = async (): Promise<EngineLine[]> => {
      if (this.disposed) throw new Error("disposed");
      await this.boot();
      const lines = new Map<number, EngineLine>();
      await this.exchange(
        [`setoption name MultiPV value ${multiPv}`, `position fen ${fen}`, `go depth ${depth}`],
        (l) => l.startsWith("bestmove"),
        (l) => {
          const parsed = parseInfoLine(l);
          if (parsed) lines.set(parsed.index, parsed.line);
        },
      );
      return [...lines.entries()].sort((a, b) => a[0] - b[0]).map(([, line]) => line);
    };
    const result = this.tail.then(run);
    this.tail = result.catch(() => undefined);
    return result;
  }

  async initialize(): Promise<void> {
    await this.boot();
  }

  async setOptions(options: Readonly<Record<string, string | number | boolean>>): Promise<void> {
    await this.boot();
    const commands = Object.entries(options).map(
      ([name, value]) => `setoption name ${name} value ${String(value)}`,
    );
    await this.exchange([...commands, "isready"], (line) => line === "readyok", undefined, this.timeoutMs);
  }

  setPosition(moves: readonly string[]): void {
    if (!this.worker) throw new EngineCancelledError("Motore non avviato");
    this.worker.postMessage(
      moves.length === 0 ? "position startpos" : `position startpos moves ${moves.join(" ")}`,
    );
  }

  async go(limits: EngineSearchLimits): Promise<string> {
    const commands = ["go"];
    if (limits.depth !== undefined) commands.push("depth", String(limits.depth));
    if (limits.movetime !== undefined) commands.push("movetime", String(limits.movetime));
    if (limits.nodes !== undefined) commands.push("nodes", String(limits.nodes));

    let bestMove = "";
    await this.exchange(
      commands,
      (line) => line.startsWith("bestmove "),
      (line) => {
        if (line.startsWith("bestmove ")) {
          bestMove = line.slice("bestmove ".length).split(/\s+/)[0] ?? "";
        }
      },
      this.timeoutMs,
    );
    if (!bestMove || bestMove === "(none)") {
      throw new Error("Stockfish non ha restituito una mossa valida");
    }
    return bestMove;
  }

  async stop(): Promise<void> {
    if (!this.worker || this.disposed) return;
    this.worker.postMessage("stop");
  }

  close() {
    this.dispose();
  }

  dispose() {
    this.disposed = true;
    this.rejectActive?.(new Error("disposed"));
    this.worker?.terminate();
    this.worker = null;
  }
}
