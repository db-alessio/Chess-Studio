import Image from "next/image";
import type { PieceRenderObject } from "react-chessboard";

const PIECES = ["wK", "wQ", "wR", "wB", "wN", "wP", "bK", "bQ", "bR", "bB", "bN", "bP"] as const;

export const cburnettPieces = Object.fromEntries(
  PIECES.map((piece) => [
    piece,
    ({ svgStyle }: { svgStyle?: React.CSSProperties } = {}) => (
      <Image
        alt=""
        aria-hidden="true"
        draggable={false}
        height={45}
        loading="eager"
        src={`/pieces/cburnett/${piece}.svg`}
        style={{ ...svgStyle, width: "100%", height: "100%", display: "block" }}
        unoptimized
        width={45}
      />
    ),
  ]),
) as PieceRenderObject;
