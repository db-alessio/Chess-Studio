"use client";

import { useMemo, type CSSProperties } from "react";
import type { Move } from "chess.js";
import { Chessboard, defaultPieces, type ChessboardOptions } from "react-chessboard";
import {
  isChessSquare,
  type Color,
  type Square,
} from "@/lib/chess";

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
      styles[lastMove.from] = { backgroundColor: "rgba(232, 217, 147, 0.62)" };
      styles[lastMove.to] = { backgroundColor: "rgba(232, 217, 147, 0.62)" };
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
            ? "radial-gradient(circle, transparent 62%, rgba(32, 44, 34, 0.5) 64%)"
            : "radial-gradient(circle, rgba(32, 44, 34, 0.42) 18%, transparent 20%)",
        ].filter(Boolean).join(", "),
      };
    }

    if (selectedSquare) {
      styles[selectedSquare] = {
        ...styles[selectedSquare],
        backgroundColor: "rgba(197, 184, 95, 0.9)",
        backgroundImage: "none",
      };
    }

    if (checkedKing) {
      styles[checkedKing] = {
        ...styles[checkedKing],
        backgroundColor: "rgba(185, 79, 76, 0.84)",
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
      pieces: defaultPieces,
      showNotation: true,
      showAnimations: true,
      allowDragging: !isGameOver && !interactionLocked,
      canDragPiece: ({ piece }) =>
        !isGameOver && !interactionLocked && piece.pieceType.startsWith(turn),
      boardStyle: {
        width: "100%",
        height: "100%",
        aspectRatio: "1 / 1",
        borderRadius: "8px",
      },
      squareStyle: {
        aspectRatio: "1 / 1",
        borderRadius: 0,
        cursor: isGameOver ? "default" : "pointer",
      },
      squareStyles,
      darkSquareStyle: { backgroundColor: "#72917a" },
      lightSquareStyle: { backgroundColor: "#e5dfce" },
      darkSquareNotationStyle: { color: "#e5dfce", fontWeight: 700 },
      lightSquareNotationStyle: { color: "#72917a", fontWeight: 700 },
      dropSquareStyle: { boxShadow: "inset 0 0 0 3px rgba(245, 220, 126, 0.8)" },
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
