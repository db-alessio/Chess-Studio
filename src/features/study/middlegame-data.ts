import type { Arrow } from "react-chessboard";
import type { Square } from "@/lib/chess";

export interface MiddlegamePosition {
  id: string;
  title: string;
  fen: string;
  question: string;
  solution: string;
  explanation: string;
  highlightedSquares: Square[];
  arrows: Arrow[];
}

export interface MiddlegameTheme {
  id: string;
  name: string;
  explanation: string;
  positions: MiddlegamePosition[];
}

export const MIDDLEGAME_THEMES: MiddlegameTheme[] = [
  {
    id: "open-files",
    name: "Colonne aperte",
    explanation: "Una torre viene a vivere sulla colonna senza ostacoli per creare pressione sul retro.",
    positions: [
      {
        id: "open-files-1",
        title: "Colonna d",
        fen: "r4rk1/ppq1bppp/2n1bn2/3p4/3P4/2PB1N2/PP2BPPP/R2Q1RK1 w - - 0 1",
        question: "Trova il piano per usare la colonna aperta.",
        solution: "f3g5",
        explanation: "Il cavallo raggiunge una casa attiva mantenendo pressione centrale.",
        highlightedSquares: ["f3", "g5", "d5"],
        arrows: [{ startSquare: "f3", endSquare: "g5", color: "#ffaa00" }],
      },
      {
        id: "open-files-2",
        title: "Pressione sulle case",
        fen: "r1bq1rk1/pp3ppp/2n1pn2/2bp4/3P4/2P1PN2/PP1NBPPP/R2Q1RK1 w - - 0 1",
        question: "Trova il piano che prepara una invasione sulla colonna.",
        solution: "d4c5",
        explanation: "Apri la posizione centrale cambiando il pedone al momento utile.",
        highlightedSquares: ["d4", "c5", "d5"],
        arrows: [{ startSquare: "d4", endSquare: "c5", color: "#ffaa00" }],
      },
    ],
  },
  {
    id: "outposts",
    name: "Avamposti",
    explanation: "Un cavallo forte può restare stabilmente in un avamposto protetto da pedoni.",
    positions: [
      {
        id: "outposts-1",
        title: "Cavallo in d5",
        fen: "r4rk1/ppp1qppp/3p4/3Np3/4P3/2P2N2/PP3PPP/R2Q1RK1 w - - 0 1",
        question: "Trova il piano per rendere stabile l'avamposto.",
        solution: "d5e7",
        explanation: "Il cavallo cerca un cambio favorevole mantenendo pressione sul centro.",
        highlightedSquares: ["d5", "e7", "e5"],
        arrows: [{ startSquare: "d5", endSquare: "e7", color: "#ffaa00" }],
      },
      {
        id: "outposts-2",
        title: "Sostegno dell'avamposto",
        fen: "r2q1rk1/ppp1nppp/3pb3/3Np3/4P3/2P2N2/PP3PPP/R2Q1RK1 w - - 0 1",
        question: "Trova il piano che sostiene il cavallo centrale.",
        solution: "c3c4",
        explanation: "Un pedone laterale può sostenere la struttura mentre il cavallo resta attivo.",
        highlightedSquares: ["c3", "c4", "d5"],
        arrows: [{ startSquare: "c3", endSquare: "c4", color: "#ffaa00" }],
      },
    ],
  },
  {
    id: "isolated-pawn",
    name: "Pedone isolato",
    explanation: "Il pedone isolato può dare attività ai pezzi, ma richiede controllo attento delle case.",
    positions: [
      {
        id: "isolated-pawn-1",
        title: "Isolato centrale",
        fen: "r1bq1rk1/pp3ppp/2n1pn2/3p4/3P4/2P2N2/PP3PPP/R1BQ1RK1 w - - 0 1",
        question: "Trova il piano per attivare i pezzi attorno al pedone isolato.",
        solution: "c1g5",
        explanation: "Attiva l'alfiere su una diagonale utile senza indebolire la struttura.",
        highlightedSquares: ["c1", "g5", "d5"],
        arrows: [{ startSquare: "c1", endSquare: "g5", color: "#ffaa00" }],
      },
      {
        id: "isolated-pawn-2",
        title: "Difesa del pedone",
        fen: "r2q1rk1/ppp1bppp/2n1pn2/3p4/3P4/2P2N2/PP1B1PPP/R2Q1RK1 w - - 0 1",
        question: "Trova il piano che mantiene il pedone centrale protetto.",
        solution: "f1e1",
        explanation: "Porta la torre su una colonna utile mantenendo la struttura compatta.",
        highlightedSquares: ["f1", "e1", "d4"],
        arrows: [{ startSquare: "f1", endSquare: "e1", color: "#ffaa00" }],
      },
    ],
  },
  {
    id: "bishop-pair",
    name: "Coppia degli alfieri",
    explanation: "Due alfieri danno spesso vantaggio in posizioni aperte e con diagonali libere.",
    positions: [
      {
        id: "bishop-pair-1",
        title: "Due alfieri aperti",
        fen: "r4rk1/pp1nqppp/2p1p3/3pP3/3P4/2PB1N2/PP3PPP/R2QR1K1 w - - 0 1",
        question: "Trova il piano che libera le diagonali degli alfieri.",
        solution: "d3c2",
        explanation: "Mantieni gli alfieri attivi e prepara il controllo delle diagonali lunghe.",
        highlightedSquares: ["d3", "c2", "e7"],
        arrows: [{ startSquare: "d3", endSquare: "c2", color: "#ffaa00" }],
      },
      {
        id: "bishop-pair-2",
        title: "Spazio per gli alfieri",
        fen: "r2q1rk1/pp2bppp/2n1pn2/2pp4/3P4/2PBPN2/PP3PPP/R2Q1RK1 w - - 0 1",
        question: "Trova il piano che migliora il raggio degli alfieri.",
        solution: "d4c5",
        explanation: "Apri la posizione centrale e migliora il raggio degli alfieri.",
        highlightedSquares: ["d4", "c5", "h6"],
        arrows: [{ startSquare: "d4", endSquare: "c5", color: "#ffaa00" }],
      },
    ],
  },
  {
    id: "king-safety",
    name: "Sicurezza del re",
    explanation: "Prima di inseguire attività, controlla che il re abbia una posizione stabile.",
    positions: [
      {
        id: "king-safety-1",
        title: "Rafforzare il re",
        fen: "r4rk1/ppp2ppp/2n1pn2/3p4/3P4/2P1PN2/PP1N1PPP/R2Q1RK1 w - - 0 1",
        question: "Trova il piano più prudente per la sicurezza del re.",
        solution: "f1e1",
        explanation: "La torre si sviluppa mantenendo il re protetto e la posizione compatta.",
        highlightedSquares: ["f1", "e1", "g1"],
        arrows: [{ startSquare: "f1", endSquare: "e1", color: "#ffaa00" }],
      },
      {
        id: "king-safety-2",
        title: "Controllo prima dell'attacco",
        fen: "r2q1rk1/ppp1bppp/2n1pn2/3p4/3P4/2P2N2/PP2BPPP/R2Q1RK1 w - - 0 1",
        question: "Trova il piano che migliora la copertura del re.",
        solution: "c3c4",
        explanation: "Sostiene la struttura centrale senza esporsi inutilmente.",
        highlightedSquares: ["c3", "c4", "g1"],
        arrows: [{ startSquare: "c3", endSquare: "c4", color: "#ffaa00" }],
      },
    ],
  },
  {
    id: "passed-pawn",
    name: "Pedone passato",
    explanation: "Un pedone passato crea una minaccia costante e richiede supporto fino alla promozione.",
    positions: [
      {
        id: "passed-pawn-1",
        title: "Avanzare il pedone",
        fen: "8/4kpp1/8/3P4/8/3K4/8/8 w - - 0 1",
        question: "Trova il piano che rende concreto il pedone passato.",
        solution: "d3e3",
        explanation: "Avvicina il re alle case chiave mantenendo il pedone supportato.",
        highlightedSquares: ["d3", "e3", "d7"],
        arrows: [{ startSquare: "d3", endSquare: "e3", color: "#ffaa00" }],
      },
      {
        id: "passed-pawn-2",
        title: "Sostegno del pedone",
        fen: "8/5pk1/8/4P3/8/5K2/8/8 w - - 0 1",
        question: "Trova il piano che avanza il pedone con supporto.",
        solution: "f3g3",
        explanation: "Avvicina il re al pedone mantenendo una posizione compatta.",
        highlightedSquares: ["f3", "g3", "e7"],
        arrows: [{ startSquare: "f3", endSquare: "g3", color: "#ffaa00" }],
      },
    ],
  },
];
