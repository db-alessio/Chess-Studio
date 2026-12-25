export type BotEvent = "greeting" | "captureOrCheck" | "captured" | "win" | "loss";

export interface ChessBot {
  id: string;
  name: string;
  elo: number;
  country: string;
  style: string;
  avatarColor: number;
  avatar?: {
    skinTone: string;
    hairColor: string;
    hairStyle: "short" | "long" | "curly" | "bald" | "bun" | "braids";
    accessory?: "glasses" | "headband" | "earring" | "hat" | "beanie";
  };
  repertoire: { w: string[]; b: string[] };
  phrases: Record<BotEvent, readonly [string, string, string]>;
}

export const CHESS_BOTS: readonly ChessBot[] = [
  {
    id: "amara", name: "Amara", elo: 100, country: "NGA", style: "Ha appena imparato le regole.",
    avatarColor: 28, repertoire: { w: [], b: [] },
    avatar: { skinTone: "#8d4e32", hairColor: "#24140f", hairStyle: "bald" },
    phrases: {
      greeting: ["Ciao, provo a imparare!", "Sono pronta a giocare.", "Le pedine si muovono così, vero?"],
      captureOrCheck: ["Ho preso una pedina!", "Scacco, forse!", "Funziona!"],
      captured: ["Oh, non l'avevo visto.", "Mi hai preso un pezzo.", "La prossima volta attenzione."],
      win: ["Ce l'ho fatta!", "Ho completato la partita.", "Che sorpresa bella!"],
      loss: ["Hai giocato bene.", "Imparo da questa partita.", "Ci riprovo presto."],
    },
  },
  {
    id: "diego", name: "Diego", elo: 250, country: "MEX", style: "Muove d'istinto.",
    avatarColor: 42, repertoire: { w: [], b: [] },
    avatar: { skinTone: "#b86f46", hairColor: "#271a12", hairStyle: "curly" },
    phrases: {
      greeting: ["Andiamo a istinto.", "Vediamo cosa viene.", "Gioco il primo colpo che sento."],
      captureOrCheck: ["Mi sembrava giusto.", "Questo lo seguivo da un po'.", "Ci provo!"],
      captured: ["Ah, era una trappola.", "Mi hai anticipato.", "Non ci avevo pensato."],
      win: ["È andata bene!", "La fortuna mi ha seguito.", "Ho chiuso al momento giusto."],
      loss: ["La prossima cambio idea.", "Hai letto bene la posizione.", "Ho imparato qualcosa."],
    },
  },
  {
    id: "yuki", name: "Yuki", elo: 400, country: "JPN", style: "Spinge tanti pedoni.",
    avatarColor: 335, repertoire: { w: [], b: [] },
    avatar: { skinTone: "#efc29f", hairColor: "#17110f", hairStyle: "short", accessory: "headband" },
    phrases: {
      greeting: ["Avanza la fanteria!", "Cerco spazio con i pedoni.", "Inizio in modo semplice."],
      captureOrCheck: ["Un passo in avanti.", "Lo spazio conta.", "Pedone in missione!"],
      captured: ["Hai fatto arretrare la linea.", "Quel pedone era utile.", "Forse troppa avanzata."],
      win: ["La struttura ha resistito.", "La spinta finale ha funzionato.", "Centro conquistato."],
      loss: ["Troppi pedoni, poche difese.", "Hai spezzato la catena.", "Riprovo con più ordine."],
    },
  },
  {
    id: "pino", name: "Pino", elo: 600, country: "ITA", style: "Distratto, lascia pezzi in presa.",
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
    id: "priya", name: "Priya", elo: 750, country: "IND", style: "Ama dare scacco.",
    avatarColor: 12, repertoire: { w: ["vienna"], b: ["pirc"] },
    avatar: { skinTone: "#a96843", hairColor: "#21130f", hairStyle: "long", accessory: "earring" },
    phrases: {
      greeting: ["Cerco subito uno scacco.", "Attenta al re.", "La posizione può dare tensione."],
      captureOrCheck: ["Scacco!", "Una nota proprio qui.", "Il re è in vista."],
      captured: ["Hai tolto il disturbo.", "Cambio programma.", "Quel pezzo serviva."],
      win: ["Lo scacco finale ha deciso.", "Ho mantenuto la pressione.", "Partita netta."],
      loss: ["Hai neutralizzato lo scacco.", "Mi hai coperto bene.", "La prossima cerco un altro finale."],
    },
  },
  {
    id: "bea", name: "Bea", elo: 850, country: "ESP", style: "Attacca subito con la donna e i pezzi leggeri.",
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
    id: "lucas", name: "Lucas", elo: 950, country: "BRA", style: "Fantasioso, cerca il contropiede.",
    avatarColor: 92, repertoire: { w: ["scotch"], b: ["scandinavian"] },
    avatar: { skinTone: "#bb7a50", hairColor: "#2a1a12", hairStyle: "curly" },
    phrases: {
      greeting: ["C'è sempre un contropiede.", "Guarda bene le risposte.", "Partiamo con fantasia."],
      captureOrCheck: ["Cambio ritmo!", "Eccolo il contrattacco.", "Questa è creativa."],
      captured: ["Hai anticipato il piano.", "Cambiamo colore.", "Non mollare il centro."],
      win: ["La sorpresa ha funzionato.", "Ho aspettato il momento giusto.", "Contropiede deciso."],
      loss: ["Hai letto la mia idea.", "Nessuna reazione bastava.", "Ci riprovo con un'altra idea."],
    },
  },
  {
    id: "fatima", name: "Fatima", elo: 1050, country: "MAR", style: "Prudente, arrocca presto.",
    avatarColor: 260, repertoire: { w: ["london"], b: ["slav"] },
    avatar: { skinTone: "#9a6242", hairColor: "#1f1713", hairStyle: "bun", accessory: "glasses" },
    phrases: {
      greeting: ["Prima metto al sicuro il re.", "Procediamo con calma.", "La base viene prima."],
      captureOrCheck: ["Difesa e controllo.", "La posizione resta sicura.", "Un passaggio prudente."],
      captured: ["Va bene, riprendo equilibrio.", "Non rischio altro.", "Proteggi sempre il re."],
      win: ["La sicurezza ha dato frutti.", "Ho costruito senza fretta.", "Il piano era solido."],
      loss: ["Hai trovato il varco.", "Non ero abbastanza sicura.", "Mi hai sorpresa in difesa."],
    },
  },
  {
    id: "nico", name: "Nico", elo: 1100, country: "FRA", style: "Ama i gambetti.",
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
    id: "noah", name: "Noah", elo: 1200, country: "AUS", style: "Cambia i pezzi appena può.",
    avatarColor: 205, repertoire: { w: ["italian"], b: ["caro-kann"] },
    avatar: { skinTone: "#e1b68f", hairColor: "#d2c3ad", hairStyle: "short", accessory: "hat" },
    phrases: {
      greeting: ["Cambio appena serve.", "Semplifico la posizione.", "Cerco meno pezzi sulla scacchiera."],
      captureOrCheck: ["Cambio utile.", "Uno in meno, uno in più.", "Riduciamo i problemi."],
      captured: ["Peccato, ma semplifico.", "Cambio alla fine.", "Ora c'è meno confusione."],
      win: ["La semplificazione ha funzionato.", "Ho tenuto la finale.", "I cambi hanno deciso."],
      loss: ["Hai lasciato meno vie d'uscita.", "Era troppo presto per cambiare.", "Hai gestito i finali meglio."],
    },
  },
  {
    id: "sara", name: "Sara", elo: 1350, country: "NLD", style: "Solida, cambia volentieri i pezzi.",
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
    id: "mei", name: "Mei", elo: 1450, country: "CHN", style: "Ordinata, controlla il centro.",
    avatarColor: 128, repertoire: { w: ["english"], b: ["queens-gambit-declined"] },
    avatar: { skinTone: "#e4b78f", hairColor: "#16120f", hairStyle: "long", accessory: "headband" },
    phrases: {
      greeting: ["Prima controllo il centro.", "Muovo con ordine.", "Cerco una struttura pulita."],
      captureOrCheck: ["Il centro risponde.", "Posizione ordinata.", "Mantengo il controllo."],
      captured: ["Non perdiamo la linea centrale.", "Riprendo il mio piano.", "Hai trovato lo spazio."],
      win: ["Il centro ha deciso.", "Tutto era al posto giusto.", "Posizione pulita fino alla fine."],
      loss: ["Hai aperto il centro.", "La mia struttura ha ceduto.", "Hai trovato il passaggio preciso."],
    },
  },
  {
    id: "mateo", name: "Mateo", elo: 1550, country: "ARG", style: "Aggressivo sul lato di re.",
    avatarColor: 188, repertoire: { w: ["kings-gambit"], b: ["sicilian-dragon"] },
    avatar: { skinTone: "#c58b64", hairColor: "#2a211a", hairStyle: "short" },
    phrases: {
      greeting: ["Premo sul lato di re.", "Cerco un attacco diretto.", "Il re avversario è il bersaglio."],
      captureOrCheck: ["Scacco sul lato di re!", "La spinta continua.", "Qui arriva la pressione."],
      captured: ["Hai fermato l'attacco.", "Cambio lato.", "Non rinuncio alla tensione."],
      win: ["L'attacco ha trovato la breccia.", "Il lato di re è caduto.", "Gioco deciso fino al finale."],
      loss: ["Hai difeso bene il re.", "L'attacco era scoperto.", "Riprendo da una base più solida."],
    },
  },
  {
    id: "dario", name: "Dario", elo: 1600, country: "ITA", style: "Tattico.",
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
    id: "thabo", name: "Thabo", elo: 1700, country: "ZAF", style: "Gioca per l'iniziativa.",
    avatarColor: 58, repertoire: { w: ["ruy-lopez"], b: ["sicilian-najdorf"] },
    avatar: { skinTone: "#70412e", hairColor: "#1d1714", hairStyle: "curly", accessory: "glasses" },
    phrases: {
      greeting: ["Tengo l'iniziativa.", "Cerco la prima idea utile.", "Partiamo con tempo."],
      captureOrCheck: ["Il tempo conta.", "Proseguo sull'iniziativa.", "Questo obbliga."],
      captured: ["Hai fermato il ritmo.", "Recupero il tempo.", "Cambio obiettivo."],
      win: ["L'iniziativa non è stata persa.", "Ho tenuto il ritmo fino alla fine.", "Ogni tempo utile ha contato."],
      loss: ["Hai tolto i tempi alla mia pressione.", "Hai giocato con precisione.", "La mia iniziativa si è esaurita."],
    },
  },
  {
    id: "leila", name: "Leila", elo: 1800, country: "IRN", style: "Paziente, accumula piccoli vantaggi.",
    avatarColor: 318, repertoire: { w: ["queens-gambit"], b: ["french"] },
    avatar: { skinTone: "#c18a62", hairColor: "#38271d", hairStyle: "bun", accessory: "earring" },
    phrases: {
      greeting: ["Cerco piccoli vantaggi.", "Non cedo il tempo.", "Costruisco con pazienza."],
      captureOrCheck: ["Un miglioramento.", "Questo passo vale.", "La differenza cresce."],
      captured: ["Conservo l'equilibrio.", "Il vantaggio resta.", "Partiamo dal prossimo dettaglio."],
      win: ["Gli piccoli vantaggi hanno contato.", "Ho accumulato con precisione.", "La pazienza ha deciso."],
      loss: ["Hai resistito meglio.", "Il vantaggio non cresceva.", "Hai tolto la continuità."],
    },
  },
  {
    id: "elena", name: "Elena", elo: 1900, country: "DEU", style: "Posizionale.",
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
    id: "minh", name: "Minh", elo: 2000, country: "VNM", style: "Calcolatore.",
    avatarColor: 224, repertoire: { w: ["ruy-lopez"], b: ["berlin"] },
    avatar: { skinTone: "#d8a77e", hairColor: "#17130f", hairStyle: "short", accessory: "glasses" },
    phrases: {
      greeting: ["Calcolo la linea principale.", "Cerco i dettagli della variante.", "Ogni mossa ha un prezzo."],
      captureOrCheck: ["L'ho calcolato.", "Questa linea è precisa.", "La variante funziona."],
      captured: ["Hai corretto il calcolo.", "Cambio continuazione.", "Questa risposta non era nella linea."],
      win: ["Il calcolo finale era chiaro.", "La variante ha funzionato.", "Precisione fino alla fine."],
      loss: ["Hai visto oltre la linea.", "Il mio calcolo aveva un varco.", "Hai trovato la continuazione corretta."],
    },
  },
  {
    id: "omar", name: "Omar", elo: 2100, country: "EGY", style: "Forte nei mediogiochi complessi.",
    avatarColor: 145, repertoire: { w: ["italian"], b: ["nimzo-indian"] },
    avatar: { skinTone: "#a06b47", hairColor: "#211711", hairStyle: "short", accessory: "glasses" },
    phrases: {
      greeting: ["Entro nei dettagli.", "Cerco il mediogioco difficile.", "La posizione diventa interessante."],
      captureOrCheck: ["Qui la struttura cambia.", "Questa manovra conta.", "Il medio gioco reagisce."],
      captured: ["Hai risolto la complicazione.", "Cerco un'altra coordinazione.", "La posizione si è chiarita."],
      win: ["La complessità mi ha aiutato.", "Ho coordinato i pezzi con precisione.", "Il mediogioco è stato deciso."],
      loss: ["Hai semplificato bene.", "La mia coordinazione è mancata.", "Hai trovato la linea più netta."],
    },
  },
  {
    id: "teo", name: "Teo", elo: 2200, country: "IRL", style: "Sempre preparato in apertura.",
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
    id: "liam", name: "Liam", elo: 2300, country: "CAN", style: "Difensore tenace.",
    avatarColor: 16, repertoire: { w: ["london"], b: ["slav"] },
    avatar: { skinTone: "#d3a27c", hairColor: "#8a5a3b", hairStyle: "bald", accessory: "beanie" },
    phrases: {
      greeting: ["Tengo la posizione.", "Cerco una difesa tenace.", "Non cedo facilmente."],
      captureOrCheck: ["Una difesa resta.", "Resisto un'altra mossa.", "La linea continua."],
      captured: ["Mi hai tolto spazio.", "Cerco le risorse.", "Non concedo subito."],
      win: ["La resistenza ha pagato.", "Ho mantenuto fino al finale.", "Nessuna linea lasciata aperta."],
      loss: ["Hai rotto la difesa.", "La pressione era continua.", "Ho resistito, ma non abbastanza."],
    },
  },
  {
    id: "temur", name: "Temur", elo: 2400, country: "UZB", style: "Dinamico e preciso nei finali.",
    avatarColor: 72, repertoire: { w: ["queens-gambit"], b: ["sicilian-najdorf"] },
    avatar: { skinTone: "#b47a52", hairColor: "#20150f", hairStyle: "short", accessory: "glasses" },
    phrases: {
      greeting: ["Il finale dipende dalle mosse ora.", "Cerco dinamismo.", "Ogni pezzo deve restare attivo."],
      captureOrCheck: ["Preciso.", "Cambio l'attività.", "La linea finale è vicina."],
      captured: ["Hai mantenuto i tempi.", "Attivo il pezzo alternativo.", "Il finale cambia."],
      win: ["Il finale è stato pulito.", "Ogni tempo era necessario.", "Ho trasformato il vantaggio."],
      loss: ["Hai concluso con precisione.", "Il finale era dalla tua parte.", "Il cambio di attività è stato decisivo."],
    },
  },
  {
    id: "vera", name: "Vera", elo: 2500, country: "POL", style: "Gioco completo.",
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
  return CHESS_BOTS.find((bot) => bot.id === id)
    ?? CHESS_BOTS.find((bot) => bot.id === "pino")
    ?? CHESS_BOTS[0];
}
