"use client";

import { useMemo, useState, type CSSProperties } from "react";
import type { Move } from "chess.js";
import {
  Chessboard,
  defaultArrowOptions,
  type Arrow,
  type ChessboardOptions,
} from "react-chessboard";
import {
  isChessSquare,
  type Color,
  type Square,
} from "@/lib/chess";
import type { MoveRank } from "@/lib/chess";
import { MoveRankIcon } from "@/components/ui/move-rank-icon";
import { cburnettPieces } from "./cburnett-pieces";
import {
  BOARD_ARROW_COLOR,
  toggleSquareMark,
  type SquareMarks,
} from "../board-marks";
import { useSettings } from "@/features/settings";

const NO_MARKS: SquareMarks = new Set();

const arrowOptions = {
  ...defaultArrowOptions,
  colors: { default: BOARD_ARROW_COLOR },
  color: BOARD_ARROW_COLOR,
} as typeof defaultArrowOptions;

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
  arrows?: Arrow[];
  automaticArrows?: Arrow[];
  moveBadge?: { square: Square; rank: MoveRank } | null;
  highlightSquares?: Square[];
  premoveEnabled?: boolean;
  premoveColor?: Color;
  premoveSquares?: Square[];
  onPremoveCancel?: () => void;
  hiddenSquares?: readonly Square[];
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
  arrows,
  automaticArrows = [],
  moveBadge,
  highlightSquares = [],
  premoveEnabled = false,
  premoveColor,
  premoveSquares = [],
  onPremoveCancel,
  hiddenSquares = [],
}: GameBoardProps) {
  const settings = useSettings();
  const [marksState, setMarksState] = useState<{ fen: string; marks: SquareMarks }>({
    fen,
    marks: new Set(),
  });
  const marks = marksState.fen === fen ? marksState.marks : NO_MARKS;

  const squareStyles = useMemo(() => {
    const styles: Record<string, CSSProperties> = {};

    for (const square of hiddenSquares) {
      styles[square] = {
        backgroundColor: "var(--board-fog, #9aa3ad)",
        backgroundImage: "none",
      };
    }

    if (lastMove && !hiddenSquares.includes(lastMove.from) && !hiddenSquares.includes(lastMove.to)) {
      styles[lastMove.from] = { backgroundColor: "var(--board-last-move)" };
      styles[lastMove.to] = { backgroundColor: "var(--board-last-move)" };
    }

    for (const move of legalMoves) {
      if (hiddenSquares.includes(move.to as Square)) continue;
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

    if (selectedSquare && !hiddenSquares.includes(selectedSquare)) {
      styles[selectedSquare] = {
        ...styles[selectedSquare],
        backgroundColor: "var(--board-selected)",
        backgroundImage: "none",
      };
    }

    for (const square of highlightSquares) {
      styles[square] = {
        ...styles[square],
        boxShadow: "inset 0 0 0 4px var(--accent)",
      };
    }

    for (const square of premoveSquares) {
      styles[square] = {
        ...styles[square],
        boxShadow: "inset 0 0 0 3px var(--board-premove)",
        outline: "2px dashed var(--board-premove)",
        outlineOffset: "-5px",
      };
    }

    if (checkedKing) {
      styles[checkedKing] = {
        ...styles[checkedKing],
        backgroundColor: "var(--board-check)",
        backgroundImage: "none",
      };
    }

    for (const square of marks) {
      const existing = styles[square]?.backgroundImage;
      styles[square] = {
        ...styles[square],
        backgroundImage: [
          "linear-gradient(var(--board-mark), var(--board-mark))",
          existing && existing !== "none" ? existing : "",
        ].filter(Boolean).join(", "),
      };
    }

    return styles;
  }, [checkedKing, hiddenSquares, highlightSquares, lastMove, legalMoves, marks, premoveSquares, selectedSquare]);

  const options = useMemo<ChessboardOptions>(
    () => ({
      id: "local-chessboard",
      position: fen,
      boardOrientation: flipped ? "black" : "white",
      pieces: cburnettPieces,
      showNotation: settings.coordinates,
      showAnimations: settings.animations,
      allowDragging: !isGameOver && (!interactionLocked || premoveEnabled),
      allowDrawingArrows: true,
      clearArrowsOnClick: true,
      clearArrowsOnPositionChange: true,
      arrowOptions,
      arrows: [...(arrows ?? []), ...automaticArrows],
      canDragPiece: ({ piece }) =>
        !isGameOver
        && (
          (!interactionLocked && piece.pieceType.startsWith(turn))
          || (premoveEnabled && premoveColor !== undefined && piece.pieceType.startsWith(premoveColor))
        ),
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
      squareRenderer: moveBadge || hiddenSquares.length > 0
        ? ({ square, children }) => (
            <div style={{ position: "relative", width: "100%", height: "100%" }}>
              {!hiddenSquares.includes(square as Square) && children}
              {moveBadge && !hiddenSquares.includes(square as Square) && square === moveBadge.square && (
                <span
                  className="board-move-badge"
                  aria-hidden="true"
                  style={{ pointerEvents: "none" }}
                >
                  <MoveRankIcon rank={moveBadge.rank} size={22} />
                </span>
              )}
            </div>
          )
        : undefined,
      darkSquareStyle: { backgroundColor: "var(--board-dark)" },
      lightSquareStyle: { backgroundColor: "var(--board-light)" },
      darkSquareNotationStyle: { color: "var(--board-light)", fontWeight: 700 },
      lightSquareNotationStyle: { color: "var(--board-dark)", fontWeight: 700 },
      dropSquareStyle: { boxShadow: "inset 0 0 0 3px var(--accent)" },
      onSquareClick: ({ square }) => {
        if ((!interactionLocked || premoveEnabled) && isChessSquare(square)) {
          onSquareClick(square);
        }
      },
      onSquareRightClick: ({ square }) => {
        onPremoveCancel?.();
        if (isChessSquare(square)) {
          setMarksState((previous) => ({
            fen,
            marks: toggleSquareMark(
              previous.fen === fen ? previous.marks : NO_MARKS,
              square,
            ),
          }));
        }
      },
      onSquareMouseDown: (_args, event) => {
        if (event.button === 0) {
          setMarksState({ fen, marks: NO_MARKS });
        }
      },
      onPieceDrag: ({ square }) => {
        if (square && isChessSquare(square)) {
          onDragPiece(square);
        }
      },
      onPieceDragCancel: onDragCancel,
      onPieceDrop: ({ sourceSquare, targetSquare }) =>
        (!interactionLocked || premoveEnabled)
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
      arrows,
      automaticArrows,
      moveBadge,
      hiddenSquares,
      premoveEnabled,
      premoveColor,
      onPremoveCancel,
      settings.coordinates,
      settings.animations,
    ],
  );

  return <Chessboard options={options} />;
}
