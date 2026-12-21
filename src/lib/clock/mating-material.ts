import type { Chess, Color } from "chess.js";

export function hasMatingMaterial(chess: Chess, color: Color): boolean {
  const pieces = chess.board().flat().filter((piece) => piece !== null);
  const own = pieces.filter((piece) => piece.color === color);
  const ownQueensOrRooks = own.filter((piece) => piece.type === "q" || piece.type === "r").length;
  const ownKnights = own.filter((piece) => piece.type === "n").length;
  const ownBishops = own.filter((piece) => piece.type === "b").length;
  const ownPawns = own.filter((piece) => piece.type === "p").length;

  if (ownQueensOrRooks > 0 || ownPawns > 0) return true;
  if (ownKnights >= 2) return true;
  if (ownKnights >= 1 && ownBishops > 0) return true;
  if (ownBishops >= 2) {
    const bishopSquares = chess.board().flatMap((row, rankIndex) =>
      row.flatMap((piece, fileIndex) =>
        piece && piece.color === color && piece.type === "b" ? [`${fileIndex % 2}${rankIndex % 2}`] : [],
      ),
    );
    if (new Set(bishopSquares).size > 1) return true;
  }
  if (ownKnights >= 1) return false;
  if (ownBishops >= 1) return false;
  return false;
}
