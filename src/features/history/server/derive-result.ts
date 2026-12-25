import { Chess } from "chess.js";
import type { SaveGameInput } from "../schemas";

export type DerivedResult =
  | { result: "1-0" | "0-1" | "1/2-1/2"; termination: string }
  | { error: "not-finished" | "import-not-finished" };

export function deriveResult(pgn: string, input: SaveGameInput): DerivedResult {
  const chess = new Chess();
  try {
    chess.loadPgn(pgn);
  } catch {
    return { error: "not-finished" };
  }
  if (chess.isCheckmate()) {
    const loser = chess.turn();
    return {
      result: loser === "w" ? "0-1" : "1-0",
      termination: "checkmate",
    };
  }
  if (chess.isStalemate()) return { result: "1/2-1/2", termination: "stalemate" };
  if (chess.isInsufficientMaterial()) return { result: "1/2-1/2", termination: "insufficient-material" };
  if (chess.isThreefoldRepetition()) return { result: "1/2-1/2", termination: "threefold-repetition" };
  if (chess.isDrawByFiftyMoves()) return { result: "1/2-1/2", termination: "fifty-move-rule" };
  if (chess.isDraw()) return { result: "1/2-1/2", termination: "draw" };

  if (input.mode === "import") return { error: "import-not-finished" };
  if (input.termination === "timeout") {
    const result = chess.getHeaders().Result;
    if (result !== "1-0" && result !== "0-1" && result !== "1/2-1/2") {
      return { error: "not-finished" };
    }
    return { result, termination: "timeout" };
  }
  if (input.termination === "resignation") {
    const result = input.userColor === "w" ? "0-1" : "1-0";
    return { result, termination: "resignation" };
  }
  return { error: "not-finished" };
}
