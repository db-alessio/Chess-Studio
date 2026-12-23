import type { Move } from "chess.js";
import type { Analyser } from "@/lib/engine";
import { analysePly, plyKey, type AnalysisCache, type PlyAnalysis } from "@/lib/review";

export interface AnalyseGameOptions {
  engine: Analyser;
  moves: readonly Move[];
  cache: AnalysisCache;
  signal: AbortSignal;
  onPly: (index: number, analysis: PlyAnalysis) => void;
  initialAnalyses?: Readonly<Record<string, PlyAnalysis>>;
}

export function getMissingPlyIndexes(
  moves: readonly Move[],
  analyses: Readonly<Record<string, PlyAnalysis>>,
): number[] {
  return moves.flatMap((move, index) => {
    const key = `${index}:${move.after}`;
    return analyses[key] ? [] : [index];
  });
}

export async function analyseGame({
  engine,
  moves,
  cache,
  signal,
  onPly,
  initialAnalyses = {},
}: AnalyseGameOptions): Promise<"done" | "cancelled"> {
  for (let index = 0; index < moves.length; index += 1) {
    if (signal.aborted) return "cancelled";
    const move = moves[index];
    if (!move) continue;
    if (initialAnalyses[plyKey(index, move)]) continue;
    const analysis = await analysePly(engine, move, cache);
    if (signal.aborted) return "cancelled";
    onPly(index, analysis);
  }
  return signal.aborted ? "cancelled" : "done";
}
