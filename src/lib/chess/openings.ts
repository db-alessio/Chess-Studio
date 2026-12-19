import type { Move } from "chess.js";

type Color = Move["color"];

export interface Opening {
  id: string;
  name: string;
  /** Colore di chi gioca l'apertura (il "repertorio"). */
  side: Color;
  /** Mosse in notazione SAN, senza simboli di scacco. */
  moves: string[];
}

function opening(id: string, name: string, side: Color, line: string): Opening {
  return { id, name, side, moves: line.split(" ") };
}

export const OPENINGS: Opening[] = [
  // Con il Bianco
  opening("ruy-lopez", "Spagnola (Ruy Lopez)", "w", "e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O Be7 Re1 b5 Bb3 d6 c3 O-O"),
  opening("italian", "Partita Italiana", "w", "e4 e5 Nf3 Nc6 Bc4 Bc5 c3 Nf6 d4 exd4 cxd4 Bb4 Nc3 Nxe4 O-O Bxc3"),
  opening("scotch", "Partita Scozzese", "w", "e4 e5 Nf3 Nc6 d4 exd4 Nxd4 Nf6 Nxc6 bxc6 e5 Qe7 Qe2 Nd5 c4 Ba6"),
  opening("kings-gambit", "Gambetto di Re", "w", "e4 e5 f4 exf4 Nf3 g5 h4 g4 Ne5 Nf6 Bc4 d5 exd5 Bd6"),
  opening("vienna", "Partita Viennese", "w", "e4 e5 Nc3 Nf6 f4 d5 fxe5 Nxe4 Nf3 Be7"),
  opening("queens-gambit", "Gambetto di Donna", "w", "d4 d5 c4 e6 Nc3 Nf6 Bg5 Be7 e3 O-O Nf3 h6 Bh4 b6"),
  opening("london", "Sistema Londra", "w", "d4 d5 Nf3 Nf6 Bf4 e6 e3 c5 c3 Nc6 Nbd2 Bd6 Bg3 O-O"),
  opening("english", "Apertura Inglese", "w", "c4 e5 Nc3 Nf6 Nf3 Nc6 g3 d5 cxd5 Nxd5 Bg2 Nb6 O-O Be7"),
  // Con il Nero
  opening("sicilian-najdorf", "Siciliana Najdorf", "b", "e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 a6 Be3 e5 Nb3 Be6"),
  opening("sicilian-dragon", "Siciliana Dragone", "b", "e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 g6 Be3 Bg7 f3 O-O Qd2 Nc6"),
  opening("french", "Difesa Francese", "b", "e4 e6 d4 d5 Nc3 Nf6 Bg5 Be7 e5 Nfd7 Bxe7 Qxe7 f4 O-O"),
  opening("caro-kann", "Difesa Caro-Kann", "b", "e4 c6 d4 d5 Nc3 dxe4 Nxe4 Bf5 Ng3 Bg6 h4 h6 Nf3 Nd7"),
  opening("scandinavian", "Difesa Scandinava", "b", "e4 d5 exd5 Qxd5 Nc3 Qa5 d4 Nf6 Nf3 c6 Bc4 Bf5"),
  opening("pirc", "Difesa Pirc", "b", "e4 d6 d4 Nf6 Nc3 g6 f4 Bg7 Nf3 O-O Bd3 Na6"),
  opening("petrov", "Difesa Russa (Petrov)", "b", "e4 e5 Nf3 Nf6 Nxe5 d6 Nf3 Nxe4 d4 d5 Bd3 Nc6 O-O Be7"),
  opening("two-knights", "Difesa dei Due Cavalli", "b", "e4 e5 Nf3 Nc6 Bc4 Nf6 Ng5 d5 exd5 Na5 Bb5 c6 dxc6 bxc6 Be2 h6 Nf3 e4 Ne5 Bd6"),
  opening("berlin", "Difesa Berlinese", "b", "e4 e5 Nf3 Nc6 Bb5 Nf6 O-O Nxe4 d4 Nd6 Bxc6 dxc6 dxe5 Nf5 Qxd8 Kxd8"),
  opening("queens-gambit-declined", "Gambetto di Donna rifiutato", "b", "d4 d5 c4 e6 Nc3 Nf6 Bg5 Be7 e3 O-O Nf3 h6 Bh4 b6"),
  opening("slav", "Difesa Slava", "b", "d4 d5 c4 c6 Nf3 Nf6 Nc3 dxc4 a4 Bf5 e3 e6 Bxc4 Bb4"),
  opening("kings-indian", "Difesa Indiana di Re", "b", "d4 Nf6 c4 g6 Nc3 Bg7 e4 d6 Nf3 O-O Be2 e5 O-O Nc6 d5 Ne7"),
  opening("nimzo-indian", "Difesa Nimzo-Indiana", "b", "d4 Nf6 c4 e6 Nc3 Bb4 e3 O-O Bd3 d5 Nf3 c5 O-O Nc6"),
];

/** Altre linee di teoria senza nome in elenco: contano come "libro" ma non come repertorio. */
const EXTRA_BOOK_LINES = [
  "e4 e5 Nf3 Nc6 Bc4 Bc5 b4 Bxb4 c3 Ba5 d4 exd4 O-O",
  "e4 e5 Nf3 Nc6 Nc3 Nf6 Bb5 Bb4 O-O O-O d3 Bxc3 bxc3 d6",
  "e4 e5 Nf3 d6 d4 Nf6 Nc3 Nbd7 Bc4 Be7",
  "e4 e5 Bc4 Nf6 d3 c6 Nf3 d5 Bb3 Bd6",
  "e4 c5 Nf3 Nc6 d4 cxd4 Nxd4 Nf6 Nc3 e5 Ndb5 d6",
  "e4 c5 Nf3 e6 d4 cxd4 Nxd4 a6 Bd3 Nf6 O-O Qc7",
  "e4 c5 c3 d5 exd5 Qxd5 d4 Nf6",
  "e4 c5 Nc3 Nc6 g3 g6 Bg2 Bg7 d3 d6",
  "e4 e6 d4 d5 e5 c5 c3 Nc6 Nf3 Qb6",
  "e4 c6 d4 d5 e5 Bf5 Nf3 e6 Be2 c5",
  "e4 d6 d4 Nf6 Nc3 g6 Nf3 Bg7 Be2 O-O O-O",
  "d4 d5 c4 dxc4 Nf3 Nf6 e3 e6 Bxc4 c5 O-O a6",
  "d4 d5 Bf4 Nf6 e3 c5 c3 Nc6 Nd2 e6",
  "d4 Nf6 c4 e6 Nf3 b6 g3 Ba6 b3 Bb4",
  "d4 Nf6 Nf3 g6 g3 Bg7 Bg2 O-O O-O d6 c4 Nbd7",
  "d4 Nf6 Nf3 e6 Bg5 h6 Bh4 d5 e3 Be7",
  "d4 Nf6 Bg5 Ne4 Bf4 c5 f3 Qa5",
  "c4 c5 Nf3 Nf6 Nc3 Nc6 g3 g6 Bg2 Bg7",
  "Nf3 d5 g3 Nf6 Bg2 e6 O-O Be7 d3 O-O",
  "Nf3 Nf6 c4 g6 Nc3 Bg7 e4 d6 d4 O-O",
].map((line) => line.split(" "));

const BOOK_LINES: string[][] = [...OPENINGS.map((o) => o.moves), ...EXTRA_BOOK_LINES];

const MAX_BOOK_PLIES = 20;

/** Toglie scacco, matto e annotazioni dalla SAN, per confrontare con le linee. */
export function cleanSan(san: string): string {
  return san.replace(/[+#!?]/g, "");
}

export function getOpening(id: string | null | undefined): Opening | null {
  return OPENINGS.find((o) => o.id === id) ?? null;
}

/** True se la sequenza (SAN) è prefisso di una linea nota. Le trasposizioni non sono riconosciute. */
export function isBookSequence(sanMoves: readonly string[]): boolean {
  if (sanMoves.length === 0 || sanMoves.length > MAX_BOOK_PLIES) return false;
  const played = sanMoves.map(cleanSan);
  return BOOK_LINES.some(
    (line) => line.length >= played.length && played.every((move, i) => line[i] === move),
  );
}

export type RepertoireNote =
  | { kind: "line"; step: number; total: number; next: string | null }
  | { kind: "deviation"; who: "you" | "opponent"; expected: string };

/**
 * Stato della partita rispetto a un'apertura scelta, dopo la semimossa `sanMoves.length - 1`.
 * Restituisce null quando non c'è nulla da dire (fuori linea da tempo, o oltre la linea).
 */
export function getRepertoireNote(
  opening: Opening,
  sanMoves: readonly string[],
): RepertoireNote | null {
  const played = sanMoves.map(cleanSan);
  const limit = Math.min(played.length, opening.moves.length);

  let mismatch = -1;
  for (let i = 0; i < limit; i++) {
    if (played[i] !== opening.moves[i]) {
      mismatch = i;
      break;
    }
  }

  if (mismatch === -1) {
    if (played.length > opening.moves.length) return null;
    return {
      kind: "line",
      step: played.length,
      total: opening.moves.length,
      next: opening.moves[played.length] ?? null,
    };
  }

  if (mismatch !== played.length - 1) return null;
  const mover: Color = mismatch % 2 === 0 ? "w" : "b";
  return {
    kind: "deviation",
    who: mover === opening.side ? "you" : "opponent",
    expected: opening.moves[mismatch] ?? "",
  };
}
