export type GameModeId = "instructor" | "bot" | "local" | "friend" | "online";

export interface GameModeInfo {
  id: GameModeId;
  label: string;
  title: string;
  description: string;
  href: string | null;
  /** Contro una persona: motore, valutazioni e istruttore devono restare spenti. */
  againstHuman: boolean;
}

export const GAME_MODES: readonly GameModeInfo[] = [
  {
    id: "instructor",
    label: "Istruttore",
    title: "Con l'Istruttore",
    description: "Un bot con nome e avatar che commenta ogni tua mossa e ti ferma sugli errori gravi.",
    href: "/gioca/istruttore",
    againstHuman: false,
  },
  {
    id: "bot",
    label: "Bot",
    title: "Contro il bot",
    description: "Partita contro Stockfish, senza commenti.",
    href: "/gioca/bot",
    againstHuman: false,
  },
  {
    id: "local",
    label: "Locale",
    title: "2 giocatori",
    description: "Fai una partita insieme, sullo stesso dispositivo.",
    href: "/gioca/locale",
    againstHuman: true,
  },
  {
    id: "friend",
    label: "Amico",
    title: "Contro un amico",
    description: "Sfida un amico con un link privato.",
    href: null,
    againstHuman: true,
  },
  {
    id: "online",
    label: "Online",
    title: "Online",
    description: "Presto potrai sfidare giocatori da ogni luogo.",
    href: null,
    againstHuman: true,
  },
] as const;

export function getGameMode(id: GameModeId): GameModeInfo {
  const mode = GAME_MODES.find((item) => item.id === id);
  if (!mode) {
    throw new Error(`Modalità di gioco sconosciuta: ${id}`);
  }
  return mode;
}
