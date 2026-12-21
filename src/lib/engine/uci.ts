import { STOCKFISH_SCRIPT_URL } from "./config";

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
  private worker: Worker | null = null;
  private booted: Promise<void> | null = null;
  private tail: Promise<unknown> = Promise.resolve();
  private lineListener: ((line: string) => void) | null = null;
  private rejectActive: ((error: Error) => void) | null = null;
  private disposed = false;

  constructor(private readonly scriptUrl: string = STOCKFISH_SCRIPT_URL) {}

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
        const worker = new Worker(this.scriptUrl);
        this.worker = worker;
        worker.onmessage = (event) => this.lineListener?.(String(event.data));
        worker.onerror = (event) => {
          this.rejectActive?.(new Error(event.message || "Errore del motore"));
        };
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

  dispose() {
    this.disposed = true;
    this.rejectActive?.(new Error("disposed"));
    this.worker?.terminate();
    this.worker = null;
  }
}
