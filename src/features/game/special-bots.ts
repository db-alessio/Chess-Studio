import { Chess, type Move } from "chess.js";
import type { ChessMoveRecord } from "@/lib/chess";
import { isSacrifice } from "@/lib/chess/tactics";

export type SpecialBotEvent = "greeting" | "captureOrCheck" | "captured" | "win" | "loss";

export interface SpecialBot {
  id: "alien" | "wall" | "kamikaze" | "exchanger" | "babbo";
  name: string;
  elo: number;
  description: string;
  avatarColor: number;
  phrases: Record<SpecialBotEvent, readonly [string, string, string]>;
  userColor?: "b";
}

export const SPECIAL_BOTS: readonly SpecialBot[] = [
  {
    id: "alien",
    name: "Alien",
    elo: 1500,
    description: "Gioca il Gambetto Alien; l'utente è sempre Nero.",
    avatarColor: 145,
    userColor: "b",
    phrases: {
      greeting: ["Il piano alieno è pronto.", "Nero sei tu: io vengo con il Gambetto Alien.", "Seguiamo la linea; poi improvvisiamo."],
      captureOrCheck: ["Un pezzo alieno cambia obiettivo.", "Scacco o cattura: la linea continua.", "La deviazione è già calcolata."],
      captured: ["La tua risposta è interessante.", "Hai deviato dal piano.", "Cambiamo traiettoria."],
      win: ["Il Gambetto Alien ha funzionato.", "La linea ha deciso.", "Obiettivo raggiunto."],
      loss: ["Hai trovato una deviazione efficace.", "Il piano alieno non ha funzionato.", "Hai interrotto la sequenza."],
    },
  },
  {
    id: "wall",
    name: "Il Muro",
    elo: 1500,
    description: "Arrocca presto e chiude la posizione.",
    avatarColor: 220,
    phrases: {
      greeting: ["Prima costruisco il muro.", "Cerco una posizione sicura.", "Arrivo presto al riparo."],
      captureOrCheck: ["La difesa resta compatta.", "Nessuna apertura inutile.", "Chiudo le linee."],
      captured: ["Perdo poco, mantengo la barriera.", "La posizione resta solida.", "Cambio solo se serve."],
      win: ["Il muro ha resistito.", "La posizione chiusa ha deciso.", "Sicurezza fino alla fine."],
      loss: ["Hai spezzato la barriera.", "Il muro ha ceduto.", "Hai trovato il varco."],
    },
  },
  {
    id: "kamikaze",
    name: "Kamikaze",
    elo: 1500,
    description: "Cerca sacrifici e scacchi.",
    avatarColor: 0,
    phrases: {
      greeting: ["Cerco il colpo audace.", "Non mi tiro indietro.", "Via con l'iniziativa."],
      captureOrCheck: ["Scacco!", "Sacrifico per avere tempo.", "La pressione conta più del pezzo."],
      captured: ["Per il momento va bene così.", "Cambio piano, resto aggressivo.", "La reazione era prevista."],
      win: ["Il sacrificio ha pagato!", "Audacia fino alla fine.", "Kamikaze ha fatto breccia."],
      loss: ["Troppo audace stavolta.", "La difesa ha retto.", "Hai neutralizzato l'attacco."],
    },
  },
  {
    id: "exchanger",
    name: "Il Cambista",
    elo: 1500,
    description: "Preferisce i cambi, soprattutto della donna.",
    avatarColor: 40,
    phrases: {
      greeting: ["Semplifichiamo.", "Cerco una posizione con meno pezzi.", "Prepariamoci agli scambi."],
      captureOrCheck: ["Cambio utile.", "Un pezzo in meno sulla scacchiera.", "La semplificazione conta."],
      captured: ["Va bene, continuiamo.", "Mi hai tolto un pezzo, ne cambio un altro.", "La posizione si alleggerisce."],
      win: ["Gli scambi hanno deciso.", "Finale semplice, partita chiusa.", "Semplificazione riuscita."],
      loss: ["Hai evitato gli scambi.", "La semplificazione non è arrivata.", "Hai tenuto i pezzi in gioco."],
    },
  },
];

export function isBabboScaccoVisible(now = new Date(), includeDate = true): boolean {
  const month = now.getMonth();
  const day = now.getDate();
  if (!includeDate) return false;
  return (month === 11 && day >= 8) || (month === 0 && day <= 6);
}

export function isSpecialBabboBotVisible(now = new Date()) {
  return isBabboScaccoVisible(now);
}

export function getSpecialBabboBot(): SpecialBot {
  return {
    id: "babbo",
    name: "Babbo Scacco",
    elo: 900,
    description: "Lascia apposta un pezzo in presa circa una volta ogni otto mosse.",
    avatarColor: 345,
    phrases: {
      greeting: ["Buone feste! Ti porto un regalo.", "Occhio ai pezzi che lascio libero.", "Il regalo si nasconde in una mossa."],
      captureOrCheck: ["Questo scacco viene con il regalo.", "Attenzione alla sorpresa.", "Una mossa festa!"],
      captured: ["Ecco il regalo: un pezzo in presa!", "Hai trovato il mio regalo!", "Prendi pure, era per te."],
      win: ["Ho chiuso anche con i regali!", "Buona festa finale.", "Hai trovato il regalo, ma ho vinto."],
      loss: ["Hai preso tutti i miei regali.", "Hai meritato la vittoria.", "Buone feste: alla prossima!"],
    },
  };
}

export function getSpecialBotById(id: string): SpecialBot | null {
  if (id === "babbo") return isSpecialBabboBotVisible() ? getSpecialBabboBot() : null;
  return SPECIAL_BOTS.find((bot) => bot.id === id) ?? null;
}

export type EngineLineForStyle = {
  move: string;
  cp?: number;
  mate?: number;
  depth: number;
};

function parseMove(move: string): ChessMoveRecord | null {
  const match = /^([a-h][1-8])([a-h][1-8])([qrbn])?$/.exec(move);
  if (!match) return null;
  return {
    from: match[1] as ChessMoveRecord["from"],
    to: match[2] as ChessMoveRecord["to"],
    ...(match[3] ? { promotion: match[3] as NonNullable<ChessMoveRecord["promotion"]> } : {}),
  };
}

export function chooseSpecialStyleMove(
  lines: readonly EngineLineForStyle[],
  specialId: "wall" | "kamikaze" | "exchanger",
  fen: string,
): ChessMoveRecord | null {
  if (lines.length === 0) return null;
  const bestCp = lines.find((line) => line.cp !== undefined)?.cp ?? 0;
  const threshold = specialId === "kamikaze" ? 250 : 150;
  const candidates: { move: ChessMoveRecord; result: Move; score: number }[] = [];

  for (const line of lines) {
    if (line.cp !== undefined && bestCp - line.cp > threshold) continue;
    const parsed = parseMove(line.move);
    if (!parsed) continue;
    const game = new Chess(fen);
    let result: Move;
    try {
      result = game.move(parsed);
    } catch {
      continue;
    }

    let score = 0;
    if (specialId === "wall") {
      if (result.san.includes("O-O")) score += 1000;
      if (result.piece === "p") score += 150;
      if (result.piece === "k" || result.piece === "r") score += 100;
      if (!result.captured) score += 25;
      if (result.san.includes("+")) score -= 50;
    } else if (specialId === "kamikaze") {
      if (isSacrifice(result, 1500)) score += 1000;
      if (result.san.includes("+") || result.san.includes("#")) score += 300;
      if (result.captured) score += 50;
    } else {
      if (result.captured === "q") score += 1200;
      if (result.captured) score += 600;
    }
    candidates.push({ move: parsed, result, score });
  }

  candidates.sort((left, right) => right.score - left.score);
  return candidates[0]?.move ?? null;
}

export function getAlienGambitMove(moves: readonly ChessMoveRecord[]): ChessMoveRecord | null {
  const sequence: ChessMoveRecord[] = [
    { from: "e2", to: "e4" },
    { from: "d2", to: "d4" },
    { from: "b1", to: "c3" },
    { from: "c3", to: "e4" },
    { from: "e4", to: "g5" },
    { from: "g5", to: "f7" },
  ];
  const expectedPrefix: ChessMoveRecord[] = [
    { from: "e2", to: "e4" },
    { from: "c7", to: "c6" },
    { from: "d2", to: "d4" },
    { from: "d7", to: "d5" },
    { from: "b1", to: "c3" },
    { from: "d5", to: "e4" },
    { from: "c3", to: "e4" },
    { from: "g8", to: "f6" },
    { from: "e4", to: "g5" },
    { from: "h7", to: "h6" },
  ];

  const matchesPrefix = expectedPrefix.every((move, index) =>
    index >= moves.length || (move.from === moves[index]?.from && move.to === moves[index]?.to),
  );
  if (!matchesPrefix) return null;
  const whiteMoveIndex = moves.length / 2;
  return Number.isInteger(whiteMoveIndex) ? sequence[whiteMoveIndex] ?? null : null;
}

export function chooseBabboGiftMove(fen: string, random = Math.random): ChessMoveRecord | null {
  const game = new Chess(fen);
  const candidates: ChessMoveRecord[] = [];
  for (const move of game.moves({ verbose: true })) {
    if (move.piece === "k") continue;
    const candidateGame = new Chess(fen);
    let moved: Move;
    try {
      moved = candidateGame.move(move);
    } catch {
      continue;
    }
    const capturable = candidateGame.moves({ verbose: true }).some((reply) =>
      reply.captured && reply.to === moved.to && reply.piece !== "k",
    );
    if (capturable) {
      candidates.push({
        from: moved.from,
        to: moved.to,
        ...(moved.promotion ? { promotion: moved.promotion as NonNullable<ChessMoveRecord["promotion"]> } : {}),
      });
    }
  }
  if (candidates.length === 0) return null;
  return candidates[Math.floor(random() * candidates.length)] ?? candidates[0] ?? null;
}
