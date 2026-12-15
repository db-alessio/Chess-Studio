"use client";

import { useMemo, type CSSProperties } from "react";
import type { Move } from "chess.js";
import { Chessboard, type ChessboardOptions } from "react-chessboard";
import {
  isChessSquare,
  type Color,
  type Square,
} from "@/lib/chess";
import { cburnettPieces } from "./cburnett-pieces";

type GameBoardProps = {
  checkedKing?: Square;
  flipped: boolean;
  fen: string;
  isGameOver: boolean;
  interactionLocked: boolean;
  legalMoves: Move[];
  lastMove?: Move;
  onDropPiece: (from: string, to: string) => boolean;
  onDragPiece: (square: string) => void;
  onDragCancel: () => void;
  onSquareClick: (square: string) => void;
  selectedSquare: Square | null;
  turn: Color;
};

export function GameBoard({
  checkedKing,
  flipped,
  fen,
  isGameOver,
  interactionLocked,
  legalMoves,
  lastMove,
  onDropPiece,
  onDragPiece,
  onDragCancel,
  onSquareClick,
  selectedSquare,
  turn,
}: GameBoardProps) {
  const squareStyles = useMemo(() => {
    const styles: Record<string, CSSProperties> = {};

    if (lastMove) {
      styles[lastMove.from] = { backgroundColor: "var(--board-last-move)" };
      styles[lastMove.to] = { backgroundColor: "var(--board-last-move)" };
    }

    for (const move of legalMoves) {
      const previousBackground = styles[move.to]?.backgroundColor;
      styles[move.to] = {
        ...styles[move.to],
        backgroundImage: [
          previousBackground
            ? `linear-gradient(${previousBackground}, ${previousBackground})`
            : "",
          move.isCapture()
            ? "radial-gradient(circle, transparent 62%, var(--board-legal-capture) 64%)"
            : "radial-gradient(circle, var(--board-legal-dot) 18%, transparent 20%)",
        ].filter(Boolean).join(", "),
      };
    }

    if (selectedSquare) {
      styles[selectedSquare] = {
        ...styles[selectedSquare],
        backgroundColor: "var(--board-selected)",
        backgroundImage: "none",
      };
    }

    if (checkedKing) {
      styles[checkedKing] = {
        ...styles[checkedKing],
        backgroundColor: "var(--board-check)",
        backgroundImage: "none",
      };
    }

    return styles;
  }, [checkedKing, lastMove, legalMoves, selectedSquare]);

  const options = useMemo<ChessboardOptions>(
    () => ({
      id: "local-chessboard",
      position: fen,
      boardOrientation: flipped ? "black" : "white",
      pieces: cburnettPieces,
      showNotation: true,
      showAnimations: true,
      allowDragging: !isGameOver && !interactionLocked,
      canDragPiece: ({ piece }) =>
        !isGameOver && !interactionLocked && piece.pieceType.startsWith(turn),
      boardStyle: {
        width: "100%",
        height: "100%",
        aspectRatio: "1 / 1",
        borderRadius: "var(--radius-board)",
      },
      squareStyle: {
        aspectRatio: "1 / 1",
        borderRadius: 0,
        cursor: isGameOver ? "default" : "pointer",
      },
      squareStyles,
      darkSquareStyle: { backgroundColor: "var(--board-dark)" },
      lightSquareStyle: { backgroundColor: "var(--board-light)" },
      darkSquareNotationStyle: { color: "var(--board-light)", fontWeight: 700 },
      lightSquareNotationStyle: { color: "var(--board-dark)", fontWeight: 700 },
      dropSquareStyle: { boxShadow: "inset 0 0 0 3px var(--accent)" },
      onSquareClick: ({ square }) => {
        if (!interactionLocked && isChessSquare(square)) {
          onSquareClick(square);
        }
      },
      onPieceDrag: ({ square }) => {
        if (square && isChessSquare(square)) {
          onDragPiece(square);
        }
      },
      onPieceDragCancel: onDragCancel,
      onPieceDrop: ({ sourceSquare, targetSquare }) =>
        !interactionLocked
        && targetSquare !== null
        && onDropPiece(sourceSquare, targetSquare),
    }),
    [
      fen,
      flipped,
      isGameOver,
      interactionLocked,
      onDragCancel,
      onDragPiece,
      onDropPiece,
      onSquareClick,
      squareStyles,
      turn,
    ],
  );

  return <Chessboard options={options} />;
}
