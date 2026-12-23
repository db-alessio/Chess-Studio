export type BotEvent = "greeting" | "captureOrCheck" | "captured" | "win" | "loss";

export interface ChessBot {
  id: string;
  name: string;
  elo: number;
  style: string;
  avatarColor: number;
  repertoire: { w: string[]; b: string[] };
  phrases: Record<BotEvent, readonly [string, string, string]>;
}

export const CHESS_BOTS: readonly ChessBot[] = [
  {
    id: "pino", name: "Pino", elo: 600, style: "Distratto, lascia pezzi in presa.",
    avatarColor: 175, repertoire: { w: ["italian"], b: ["french"] },
    phrases: {
      greeting: ["Ciao! Com'è che muove il cavallo?", "Ciao! Vediamo cosa succede.", "Partiamo piano."],
      captureOrCheck: ["Toh, ci sono riuscito!", "Questa l'ho presa!", "Ci sono anche io!"],
      captured: ["Ops, non l'avevo visto.", "Ah, quello era importante.", "Me ne sono accorto troppo tardi."],
      win: ["Ho vinto? Davvero?", "Ce l'ho fatta, incredibile!", "Ho chiuso bene, mi sa."],
      loss: ["Bella partita, imparo!", "Hai giocato meglio tu.", "La prossima faccio meno distrazioni."],
    },
  },
  {
    id: "bea", name: "Bea", elo: 850, style: "Attacca subito con la donna e i pezzi leggeri.",
    avatarColor: 35, repertoire: { w: ["italian"], b: ["scandinavian"] },
    phrases: {
      greeting: ["Pronti? Io parto all'attacco!", "Via, voglio subito l'iniziativa.", "Non aspettiamo troppo!"],
      captureOrCheck: ["Arrivo!", "Questo lo prendo!", "Ti porto pressione."],
      captured: ["Non mi fermi.", "Perderò ancora qualcosa, ma vado avanti.", "Lo avevo dimenticato."],
      win: ["Troppo veloce per te?", "Questa partita è stata mia.", "La pressione ha funzionato."],
      loss: ["Rivincita, subito.", "Hai trovato la risposta giusta.", "Non mi fermo qui."],
    },
  },
  {
    id: "nico", name: "Nico", elo: 1100, style: "Ama i gambetti.",
    avatarColor: 75, repertoire: { w: ["kings-gambit"], b: ["scandinavian"] },
    phrases: {
      greeting: ["Ti offro qualcosa. Ti fidi?", "Un gambetto è sempre in agguato.", "Rischiamo un po'?"],
      captureOrCheck: ["Questo me lo prendo.", "Il rischio vale.", "Bella! Questa è mia."],
      captured: ["Fa parte del piano. Forse.", "Perdo un pezzo, provo uguale.", "Era un sacrificio non programmato."],
      win: ["Il rischio paga.", "Ho trovato il colpo giusto.", "Alla fine il gambetto ha parlato."],
      loss: ["Stavolta ho osato troppo.", "Forse il sacrificio era troppo.", "Ho imparato da questo rischio."],
    },
  },
  {
    id: "sara", name: "Sara", elo: 1350, style: "Solida, cambia volentieri i pezzi.",
    avatarColor: 205, repertoire: { w: ["london"], b: ["caro-kann"] },
    phrases: {
      greeting: ["Buona partita. Con calma.", "Procediamo con ordine.", "Un passo alla volta."],
      captureOrCheck: ["Una cosa alla volta.", "Ragionevole.", "Manteniamo l'equilibrio."],
      captured: ["Va bene, si continua.", "Cambio utile.", "Non alteriamo il piano."],
      win: ["Solidità.", "La posizione era sotto controllo.", "Finita con precisione."],
      loss: ["Complimenti, hai trovato un varco.", "Hai avuto ragione tu.", "Hai trovato il passaggio decisivo."],
    },
  },
  {
    id: "dario", name: "Dario", elo: 1600, style: "Tattico.",
    avatarColor: 15, repertoire: { w: ["scotch"], b: ["sicilian-dragon"] },
    phrases: {
      greeting: ["Occhio alle forchette.", "Cercherò i dettagli.", "Attenzione alle combinazioni."],
      captureOrCheck: ["Colpito.", "C'è un colpo qui.", "Questo conta."],
      captured: ["Buon colpo.", "Visto bene.", "Hai lavorato bene."],
      win: ["I dettagli contano.", "Il colpo decisivo c'era.", "Fine partita: precisione."],
      loss: ["Hai calcolato meglio di me.", "Hai visto oltre.", "Complimenti, hai preso l'iniziativa."],
    },
  },
  {
    id: "elena", name: "Elena", elo: 1900, style: "Posizionale.",
    avatarColor: 310, repertoire: { w: ["queens-gambit"], b: ["slav"] },
    phrases: {
      greeting: ["Vediamo chi piazza meglio i pezzi.", "Seguiremo il piano.", "La struttura conta."],
      captureOrCheck: ["Con ordine.", "Un passaggio preciso.", "La posizione guida."],
      captured: ["Ho altre risorse.", "Il piano continua.", "Non perdiamo coerenza."],
      win: ["La posizione parlava chiaro.", "Il vantaggio è stato gestito.", "Il piano ha funzionato."],
      loss: ["Bel piano, complimenti.", "Hai trovato la migliore conclusione.", "Hai spezzato la struttura al momento giusto."],
    },
  },
  {
    id: "teo", name: "Teo", elo: 2200, style: "Sempre preparato in apertura.",
    avatarColor: 230, repertoire: { w: ["ruy-lopez"], b: ["sicilian-najdorf"] },
    phrases: {
      greeting: ["Ho studiato. E tu?", "Vediamo chi conosce la linea.", "Prepariamoci bene."],
      captureOrCheck: ["Era previsto.", "Nella preparazione.", "Questa continuazione è nota."],
      captured: ["Questa non era nei libri.", "Una deviazione.", "La preparazione ha un limite."],
      win: ["La preparazione serve.", "La teoria ha fatto il resto.", "Linea preparata, partita chiusa."],
      loss: ["Devo ripassare.", "La linea mi ha tradito.", "Hai trovato il momento fuori teoria."],
    },
  },
  {
    id: "vera", name: "Vera", elo: 2500, style: "Gioco completo.",
    avatarColor: 345, repertoire: { w: ["english"], b: ["nimzo-indian"] },
    phrases: {
      greeting: ["Buona fortuna.", "Partiamo.", "Calcoliamo bene."],
      captureOrCheck: ["Attento.", "Questo conta.", "La posizione cambia."],
      captured: ["Ben visto.", "Corretto.", "Hai trovato la risposta."],
      win: ["Grazie della partita.", "Partita completa.", "Fine."],
      loss: ["Meritato.", "Complimenti.", "Hai giocato meglio."],
    },
  },
];

export function getBotById(id: string): ChessBot {
  return CHESS_BOTS.find((bot) => bot.id === id) ?? CHESS_BOTS[0];
}
