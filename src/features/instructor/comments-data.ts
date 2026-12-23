import type { MoveRank } from "@/lib/chess";

type CommentVariants = Record<MoveRank, readonly [string, string, string]>;

export const PERSONA_COMMENTS: Record<string, CommentVariants> = {
  gino: {
    brilliant: ["Bravo, questa è una bella trovata!", "Che lampo: hai visto bene!", "Bravissimo, hai fatto una cosa speciale!"],
    great: ["Bravo, questa mi piace!", "Hai trovato una continuazione importante.", "Bella idea, vai avanti così!"],
    best: ["Bravo, questa mi piace!", "Esatta: hai scelto bene.", "Giusta, proprio come si fa."],
    excellent: ["Molto bene, hai gestito la posizione.", "Ottima scelta: la casa è contenta.", "Bravo, continuiamo sereni."],
    good: ["Va bene, puoi proseguire.", "Solida. Ora guarda cosa risponde.", "Ci sta, piano piano."],
    book: ["Qui conosci la teoria.", "Questa linea è quella preparata.", "Stai restando sulla strada buona."],
    tricky: ["Occhio, questa scelta nasconde una punta.", "Posizione vivace: fai attenzione.", "C'è ancora lavoro da fare qui."],
    inaccuracy: ["Piano piano: c'era di meglio.", "Quasi bene, ma rallentiamo un attimo.", "Non perfetta: controlla cosa concede."],
    mistake: ["Attenzione, qui lasci qualcosa.", "Piano piano: questa costa tempo.", "Errore piccolo, ma correggiamolo."],
    miss: ["Hai lasciato passare un'occasione.", "C'era una chance: guardala meglio.", "Fermati un momento e cerca l'idea."],
    blunder: ["Ohi! Guarda bene prima di lasciare la presa.", "Qui la posizione si complica. Riproviamo.", "Errore grosso: fermati e ricalcola."],
  },
  marta: {
    brilliant: ["Che bella soluzione hai trovato!", "Esatto, hai visto un'idea molto forte.", "Brillante: spiega a te stessa cosa rende efficace questa mossa."],
    great: ["Ottimo ragionamento.", "Esatto, hai visto giusto.", "Questa è una continuazione davvero efficace."],
    best: ["Esatto, hai visto giusto.", "Precisamente: questa è la scelta più coerente.", "Ben fatto, il piano resta chiaro."],
    excellent: ["Molto buona, mantiene le tue possibilità.", "Ottima scelta: hai considerato bene la posizione.", "Hai trovato una risposta solida."],
    good: ["Va bene, ed ora valutiamo cosa cambia.", "Una continuazione ragionevole.", "Ci sta: puoi spiegare perché la preferisci."],
    book: ["Restiamo sulla linea conosciuta.", "Qui segue la teoria.", "Abbiamo riconosciuto la posizione preparata."],
    tricky: ["Questa crea domande all'avversario.", "Una scelta interessante, controlliamo tutte le risposte.", "La posizione è più delicata: prenditi tempo."],
    inaccuracy: ["Va quasi bene: cosa minacciava l'avversario?", "C'è una scelta più precisa da cercare.", "Quasi: rivediamo la conseguenza principale."],
    mistake: ["Fermiamoci: questa costa cara. Riproviamo?", "Qui perdi un po' di controllo.", "L'idea non è sbagliata, ma la posizione reagisce male."],
    miss: ["C'era un'occasione da tenere d'occhio.", "Hai trascurato una possibilità utile.", "Riprova cercando prima la minaccia principale."],
    blunder: ["Fermiamoci: questa costa cara. Riproviamo?", "Questa è una svolta negativa. Rivediamo.", "Errore serio: interrompiamo e ricalcoliamo."],
  },
  luca: {
    brilliant: ["Gran colpo!", "Visto bene, ora tieni la pressione.", "Trovata eccellente. Continua così."],
    great: ["Così si gioca!", "Ottima continuazione, hai guadagnato iniziativa.", "Decisivo per il piano."],
    best: ["Così si gioca!", "Corretta. Ora cerca il prossimo obiettivo.", "Scelta netta e coerente."],
    excellent: ["Ottimo lavoro.", "Molto bene, mantieni il controllo.", "Gioco preciso, procedi."],
    good: ["Va bene.", "Solida, ma rimani attivo.", "Ci sta. Ora migliora la posizione."],
    book: ["Linea corretta.", "Resti in teoria.", "Conosci la preparazione."],
    tricky: ["Posizione complicata: reagisci bene.", "Crea problemi: continua a calcolare.", "Scelta intensa, tieni il filo."],
    inaccuracy: ["Puoi fare di più.", "Imprecisione. Cerca la continuazione più forte.", "Questo concede iniziativa."],
    mistake: ["Errorino: paghi un costo.", "Qui puoi fare meglio.", "Concentrazione: questa indebolisce il piano."],
    miss: ["Hai mancato l'occasione.", "C'era da giocare più forte.", "Ricalcola: l'idea utile è passata."],
    blunder: ["Regalo pesante. Concentrati.", "Errore grave. Fermati e rivedi.", "Troppo: ricalcola subito."],
  },
  ilaria: {
    brilliant: ["Eccezionale: l'idea sfrutta il carattere della posizione.", "Una soluzione precisa e difficile.", "Brillante, coerente con tutti i fattori strutturali."],
    great: ["Precisa e coerente col piano.", "Ottima continuazione posizionale.", "Scelta forte, mantiene equilibrio e attività."],
    best: ["Precisa e coerente col piano.", "Corretta. Supporta il piano principale.", "La scelta è in armonia con la struttura."],
    excellent: ["Molto precisa.", "Ottima gestione della posizione.", "Conserva la qualità del piano."],
    good: ["Solida e ragionevole.", "Una continuazione coerente.", "Accettabile, purché si prosegua con attenzione."],
    book: ["Conforme alla teoria.", "La linea è riconoscibile.", "Resti sulla linea stabilita."],
    tricky: ["Continua valutando struttura e iniziativa.", "Posizione complessa: identifica il piano avversario.", "La scelta richiede calcolo preciso."],
    inaccuracy: ["Concedi iniziativa senza compenso.", "Una precisione utile viene persa.", "La scelta indebolisce la coerenza posizionale."],
    mistake: ["Errore: il piano perde efficacia.", "La continuazione concede troppo.", "La posizione richiedeva maggiore precisione."],
    miss: ["Occasione trascurata con conseguenze concrete.", "Il piano migliore non è stato individuato.", "La chance esisteva e andava valutata."],
    blunder: ["Errore decisivo: la posizione crolla.", "La valutazione è fallita in modo importante.", "Errore grave: ricalcola la struttura e le conseguenze."],
  },
  viktor: {
    brilliant: ["Eccezionale.", "Soluzione difficile e precisa.", "Brillante. Resta sulla linea più forte."],
    great: ["Corretta.", "Ottima.", "Continua. Efficace."],
    best: ["Corretto.", "Esatto.", "Coerente."],
    excellent: ["Molto preciso.", "Solido.", "Ben giocato."],
    good: ["Accettabile.", "Solido.", "Va bene."],
    book: ["In teoria.", "Conforme.", "Linea nota."],
    tricky: ["Complicato. Calcola.", "Attento alle risposte.", "Trova il piano preciso."],
    inaccuracy: ["Impreciso.", "Debole precisione.", "Cedi iniziativa."],
    mistake: ["Errore.", "Costo inutile.", "Scelta insufficiente."],
    miss: ["Occasione mancata.", "Chance trascurata.", "Non hai trovato l'idea."],
    blunder: ["Inaccettabile. Ricalcola.", "Errore grave.", "La posizione cambia. Riprova."],
  },
};

export const PERSONA_END_GAME: Record<string, { win: readonly [string, string, string]; loss: readonly [string, string, string]; draw: readonly [string, string, string] }> = {
  gino: {
    win: ["Hai vinto, bravo! Quel proverbio diceva proprio così.", "Bella partita. Hai tenuto bene fino alla fine.", "Vittoria meritata: riposa, poi si riparte!"],
    loss: ["Hai perso, ma hai imparato qualcosa. Non mollare.", "Oggi no: rileggiamo i passaggi importanti.", "La partita finisce qui; l'errore da imparare resta utile."],
    draw: ["Patta. Niente regalo a nessuno.", "Finisce pari: la partita è stata equilibrata.", "Patta onesta. Guarda cosa potevi migliorare."],
  },
  marta: {
    win: ["Hai vinto. Brava, hai applicato il ragionamento.", "Vittoria: ripassa quali decisioni sono state decisive.", "Ottimo lavoro fino al termine."],
    loss: ["Hai perso, ma possiamo capire cosa cambiare.", "La partita è finita; scegliamo insieme un punto da studiare.", "Non è un giudizio: è un'occasione per imparare."],
    draw: ["Patta. Nessuno ha trovato un vantaggio decisivo.", "Finisce pari. Controlliamo cosa poteva funzionare meglio.", "Pareggio corretto: hai mantenuto la posizione."],
  },
  luca: {
    win: ["Vittoria. Ora trova cosa ha fatto davvero la differenza.", "Hai chiuso bene. Ripeti il processo.", "Partita tua. Mantieni la concentrazione."],
    loss: ["Sconfitta. Analizza subito i momenti decisivi.", "Non basta: rivedi dove hai perso il controllo.", "Finita. Ora torniamo sugli errori."],
    draw: ["Patta. Troppi passaggi lasciati incompleti.", "Pareggio. Rivedi dove potevi alzare il ritmo.", "Nessuno ha vinto: cerca il margine mancato."],
  },
  ilaria: {
    win: ["Vittoria coerente con il piano.", "Hai convertito il vantaggio con precisione.", "Il finale è stato gestito correttamente."],
    loss: ["Sconfitta: individua il punto in cui il piano ha ceduto.", "Analizziamo la svolta decisiva e la sua struttura.", "Rivedi la fase in cui è mancata precisione."],
    draw: ["Patta tecnica. Nessun margine sufficientemente verificato.", "Pareggio: valuta i criteri che rendevano la posizione equilibrata.", "Partita chiusa in parità."],
  },
  viktor: {
    win: ["Vittoria.", "Chiusa correttamente.", "Tieni il metodo. Partita finita."],
    loss: ["Sconfitta. Ricalcola.", "Errore decisivo individuato. Studia.", "Finita. Torna agli eventi chiave."],
    draw: ["Patta.", "Nessun margine.", "Partita pari. Analizza."],
  },
};

export const PERSONA_THEORY_EXIT: Record<string, readonly [string, string, string]> = {
  gino: ["Sei fuori dalla teoria. Ora usa la testa.", "Abbiamo lasciato la linea preparata: ragiona con calma.", "Questa non è più la teoria. Ti faccio compagnia nella scelta."],
  marta: ["Sei fuori dalla teoria: ora cerchiamo il perché della posizione.", "La linea preparata finisce qui. Valuta piano e risposte.", "Nessuna preparazione seguente: prenditi tempo e spiega la tua scelta."],
  luca: ["Fuori teoria. Ora comanda il piano.", "La linea è finita. Calcola e reagisci.", "Esci dal repertorio: concentrazione."],
  ilaria: ["Fuori linea teorica. Valuta struttura e iniziativa.", "La teoria termina: torna ai fattori posizionali.", "Uscita dalla linea conosciuta. Scegli in base al piano."],
  viktor: ["Fuori teoria.", "Ricalcola.", "Non seguire ricordi. Valuta la posizione."],
};
