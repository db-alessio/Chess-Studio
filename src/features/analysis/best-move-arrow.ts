import type { Move } from "chess.js";
import type { Arrow } from "react-chessboard";
import { moveToUci, uciToMove } from "@/lib/chess";
import type { MoveReview, PlyAnalysis } from "@/lib/review";
import { BOARD_BEST_MOVE_COLOR } from "@/features/game/board-marks";

export function bestMoveArrow({
  move,
  review,
  analysis,
}: {
  move: Move | undefined;
  review: MoveReview | null;
  analysis: PlyAnalysis | undefined;
}): Arrow[] {
  if (!move || !review?.bestSan || !analysis?.before[0]) return [];

  const uci = analysis.before[0].move;
  if (!/^[a-h][1-8][a-h][1-8][qrbn]?$/.test(uci)) return [];
  if (moveToUci(move) === uci) return [];

  const best = uciToMove(move.before, uci);
  if (!best || moveToUci(best) !== uci) return [];

  return [{
    startSquare: best.from,
    endSquare: best.to,
    color: BOARD_BEST_MOVE_COLOR,
  }];
}
