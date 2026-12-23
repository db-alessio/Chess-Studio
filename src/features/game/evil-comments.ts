export type EvilCommentEvent = "greeting" | "bookMove" | "captureOrCheck" | "captured" | "win" | "loss";

export const EVIL_COMMENTS: Record<EvilCommentEvent, readonly [string, string, string, string]> = {
  greeting: [
    "Finalmente. Io e te.",
    "So già cosa stai per fare.",
    "Facciamola finita.",
    "Ricominciamo da te.",
  ],
  bookMove: [
    "Questa l'hai fatta tu. Ricordi?",
    "La tua abitudine parla.",
    "L'ho già vista dalla tua parte.",
    "Ho copiato la partita giusta.",
  ],
  captureOrCheck: [
    "Grazie, lo tengo io.",
    "Hai lasciato un'apertura.",
    "Era alla portata.",
    "Questo era disponibile.",
  ],
  captured: [
    "Mi stai copiando?",
    "Goditelo.",
    "Un regalo non richiesto.",
    "Segna il colpo.",
  ],
  win: [
    "La versione migliore sono io.",
    "Riconosci cosa hai creato.",
    "Ho semplicemente continuato.",
    "La copia ha imparato.",
  ],
  loss: [
    "Ridi pure. Torno con quello che hai imparato.",
    "Questa volta hai battuto te stesso.",
    "Non hai perso contro di me. L'hai fatto per conto tuo.",
    "Ricordati dove hai fatto male.",
  ],
};
