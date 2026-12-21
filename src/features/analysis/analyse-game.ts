import type { Move } from "chess.js";
import type { Analyser } from "@/lib/engine";
import { analysePly, type AnalysisCache, type PlyAnalysis } from "@/lib/review";

export interface AnalyseGameOptions {
  engine: Analyser;
  moves: readonly Move[];
  cache: AnalysisCache;
  signal: AbortSignal;
  onPly: (index: number, analysis: PlyAnalysis) => void;
}

export async function analyseGame({
  engine,
  moves,
  cache,
  signal,
  onPly,
}: AnalyseGameOptions): Promise<"done" | "cancelled"> {
  for (let index = 0; index < moves.length; index += 1) {
    if (signal.aborted) return "cancelled";
    const move = moves[index];
    if (!move) continue;
    const analysis = await analysePly(engine, move, cache);
    if (signal.aborted) return "cancelled";
    onPly(index, analysis);
  }
  return signal.aborted ? "cancelled" : "done";
}
