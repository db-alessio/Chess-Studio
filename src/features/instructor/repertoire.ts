import { Chess, type Move } from "chess.js";
import { cleanSan, getOpening, type ChessMoveRecord, type Color, type Opening, type PromotionPiece } from "@/lib/chess";
import type { InstructorPersona } from "./personas";

export type RepertoireRandom = () => number;

export function chooseRepertoireOpening(
  persona: InstructorPersona,
  botColor: Color,
  selectedOpeningId: string,
  random: RepertoireRandom = Math.random,
): Opening | null {
  if (selectedOpeningId) {
    return getOpening(selectedOpeningId);
  }
  const compatibleIds = persona.repertoire[botColor];
  if (compatibleIds.length === 0) return null;
  const index = Math.min(
    compatibleIds.length - 1,
    Math.max(0, Math.floor(random() * compatibleIds.length)),
  );
  return getOpening(compatibleIds[index]);
}

export function getRepertoireMove(
  opening: Opening | null,
  moves: readonly ChessMoveRecord[],
  botColor: Color,
): ChessMoveRecord | null {
  if (!opening) return null;
  const game = new Chess();
  for (const move of moves) {
    try {
      game.move(move);
    } catch {
      return null;
    }
  }
  if (game.turn() !== botColor) return null;

  const playedMoves = game.history({ verbose: true });
  if (playedMoves.length >= opening.moves.length) return null;
  for (let index = 0; index < playedMoves.length; index += 1) {
    const played = playedMoves[index] as Move | undefined;
    if (!played || cleanSan(played.san) !== cleanSan(opening.moves[index])) return null;
  }

  const san = opening.moves[playedMoves.length];
  const candidate = game.moves({ verbose: true }).find(
    (move) => cleanSan(move.san) === cleanSan(san),
  );
  if (!candidate) return null;
  return {
    from: candidate.from,
    to: candidate.to,
    ...(candidate.promotion && ["q", "r", "b", "n"].includes(candidate.promotion)
      ? { promotion: candidate.promotion as PromotionPiece }
      : {}),
  };
}
