"use client";

import { GameBoard } from "./game-board";

export function PlayPreviewBoard() {
  return (
    <div
      className="play-preview-board"
      aria-label="Posizione iniziale"
      style={{ pointerEvents: "none" }}
    >
      <GameBoard
        flipped={false}
        fen="rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1"
        isGameOver={true}
        interactionLocked={true}
        legalMoves={[]}
        onDropPiece={() => false}
        onDragPiece={() => undefined}
        onDragCancel={() => undefined}
        onSquareClick={() => undefined}
        selectedSquare={null}
        turn="w"
      />
    </div>
  );
}
