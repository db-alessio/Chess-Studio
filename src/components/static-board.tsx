"use client";

import { Chess } from "chess.js";

type StaticBoardProps = {
  pgn: string;
  className?: string;
  squareClassName?: string;
};

export function StaticBoard({
  pgn,
  className = "home-board",
  squareClassName = "home-board-square",
}: StaticBoardProps) {
  let board: ReturnType<Chess["board"]>;
  try {
    const chess = new Chess();
    chess.loadPgn(pgn);
    board = chess.board();
  } catch {
    board = new Chess().board();
  }

  return (
    <div className={className} aria-hidden="true">
      {board.flat().map((piece, index) => (
        <span className={squareClassName} key={index}>
          {piece && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={`/pieces/cburnett/${piece.color}${piece.type.toUpperCase()}.svg`}
              alt=""
              draggable={false}
            />
          )}
        </span>
      ))}
    </div>
  );
}
