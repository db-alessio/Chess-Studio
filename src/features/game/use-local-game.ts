"use client";

import { useCallback, useMemo, useState } from "react";
import type { Move } from "chess.js";
import {
  createGameFromMoves,
  getGameOutcome,
  getLegalMoves,
  isChessSquare,
  type ChessMoveRecord,
  type Color,
  type GameOutcome,
  type PromotionPiece,
  type Square,
} from "@/lib/chess";

export type MoveAttempt = "moved" | "promotion-required" | "illegal";

export type PromotionRequest = {
  from: Square;
  to: Square;
  color: Color;
};

export function useLocalGame({ interactionLocked = false }: { interactionLocked?: boolean } = {}) {
  const [moveSequence, setMoveSequence] = useState<ChessMoveRecord[]>([]);
  const [selectedSquare, setSelectedSquare] = useState<Square | null>(null);
  const [promotionRequest, setPromotionRequest] = useState<PromotionRequest | null>(null);
  const game = useMemo(() => createGameFromMoves(moveSequence), [moveSequence]);
  const history: Move[] = game.history({ verbose: true });
  const outcome: GameOutcome = getGameOutcome(game);
  const legalMoves = selectedSquare ? getLegalMoves(game, selectedSquare) : [];
  const checkedKing = outcome.type === "active" && outcome.inCheck
    ? game.board().flat().find((piece) => piece?.type === "k" && piece.color === game.turn())?.square
    : undefined;

  function attemptMove(from: Square, to: Square, promotion?: PromotionPiece): MoveAttempt {
    if (interactionLocked || outcome.type !== "active") {
      return "illegal";
    }

    const candidates = getLegalMoves(game, from).filter((move) => move.to === to);
    if (candidates.length === 0) {
      return "illegal";
    }

    if (candidates.some((move) => move.promotion) && !promotion) {
      const piece = game.get(from);
      if (!piece) {
        return "illegal";
      }
      setPromotionRequest({ from, to, color: piece.color });
      setSelectedSquare(from);
      return "promotion-required";
    }

    const move = candidates.find((candidate) =>
      promotion ? candidate.promotion === promotion : !candidate.promotion,
    );
    if (!move) {
      return "illegal";
    }

    const nextMove: ChessMoveRecord = {
      from,
      to,
      ...(promotion ? { promotion } : {}),
    };
    setMoveSequence((current) => [...current, nextMove]);
    setSelectedSquare(null);
    setPromotionRequest(null);
    return "moved";
  }

  function selectSquare(square: string) {
    if (
      interactionLocked
      || !isChessSquare(square)
      || outcome.type !== "active"
      || promotionRequest
    ) {
      return;
    }

    if (selectedSquare && selectedSquare !== square) {
      const result = attemptMove(selectedSquare, square);
      if (result !== "illegal") {
        return;
      }
    }

    const piece = game.get(square);
    setSelectedSquare(piece?.color === game.turn() ? square : null);
  }

  function dragPiece(square: string) {
    if (
      !interactionLocked
      && isChessSquare(square)
      && outcome.type === "active"
      && game.get(square)?.color === game.turn()
    ) {
      setSelectedSquare(square);
    }
  }

  function clearSelection() {
    if (!promotionRequest) {
      setSelectedSquare(null);
    }
  }

  function dropPiece(from: string, to: string): boolean {
    if (interactionLocked || !isChessSquare(from) || !isChessSquare(to)) {
      return false;
    }
    return attemptMove(from, to) === "moved";
  }

  function cancelPromotion() {
    setPromotionRequest(null);
    setSelectedSquare(null);
  }

  function choosePromotion(piece: PromotionPiece) {
    if (promotionRequest) {
      attemptMove(promotionRequest.from, promotionRequest.to, piece);
    }
  }

  function undoMove() {
    setMoveSequence((current) => current.slice(0, -1));
    setSelectedSquare(null);
    setPromotionRequest(null);
  }

  function undoBotMove(playerColor: Color) {
    setMoveSequence((current) => {
      const next = [...current];
      const lastMove = createGameFromMoves(next).history({ verbose: true }).at(-1);
      if (lastMove && lastMove.color !== playerColor) {
        next.pop();
      }
      while (next.length > 0 && createGameFromMoves(next).turn() !== playerColor) {
        next.pop();
      }
      return next;
    });
    setSelectedSquare(null);
    setPromotionRequest(null);
  }

  const rollbackMoves = useCallback((count: number) => {
    setMoveSequence((current) => current.slice(0, Math.max(0, current.length - count)));
    setSelectedSquare(null);
    setPromotionRequest(null);
  }, []);

  function resetGame() {
    setMoveSequence([]);
    setSelectedSquare(null);
    setPromotionRequest(null);
  }

  const appendMove = useCallback((move: ChessMoveRecord) => {
    setMoveSequence((current) => [...current, move]);
  }, []);

  return {
    checkedKing,
    clearSelection,
    dropPiece,
    dragPiece,
    game,
    history,
    legalMoves,
    moveSequence,
    outcome,
    promotionRequest,
    selectSquare,
    selectedSquare,
    choosePromotion,
    cancelPromotion,
    resetGame,
    undoMove,
    undoBotMove,
    rollbackMoves,
    appendMove,
  };
}
