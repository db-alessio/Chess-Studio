import type { Opening } from "@/lib/chess";

export const OPENING_INTRODUCTIONS: Record<string, string> = {
  "ruy-lopez": "Una struttura centrale cercando tempi di sviluppo e una pressione controllata.",
  italian: "Sviluppo rapido e centralizzazione, con una struttura semplice da capire.",
  scotch: "L'azione centrale arriva presto, quindi lo sviluppo deve restare coerente.",
  "kings-gambit": "Il Bianco propone spazio al centro per aprire linee e svilupparsi rapidamente.",
  vienna: "La pressione centrale nasce con pedoni e pezzi, senza una sola preparazione obbligatoria.",
  "queens-gambit": "Il pedone centrale prepara spazio e sviluppo, più che una conquista permanente.",
  london: "Una struttura stabile e prevedibile permette di sviluppare i pezzi con ordine.",
  english: "La partita parte in modo laterale e conserva flessibilità nella struttura.",
  "sicilian-najdorf": "Il Nero cerca squilibri asimmetrici e controgioco sul lato di re.",
  "sicilian-dragon": "Lo sviluppo del nero punta a un fianchetto solido e a contrattacchi nel centro.",
  french: "Il Nero concede spazio al centro in cambio di tempo per contrastarlo.",
  "caro-kann": "Una struttura compatta del nero, con particolare attenzione alla casella leggera.",
  scandinavian: "Il Nero porta la dama presto in campo e cerca rapidità nello sviluppo.",
  pirc: "Il Nero lascia il centro al bianco e prepara la sua contestazione.",
  petrov: "Lo sviluppo simmetrico punta a una posizione solida con tempi utili.",
  "two-knights": "Due pezzi attivi chiedono al bianco di scegliere con attenzione.",
  berlin: "Una linea compatta che privilegia sviluppo e semplificazioni controllate.",
  "queens-gambit-declined": "Il Nero mantiene il pedone centrale e prepara uno sviluppo naturale.",
  slav: "La struttura del nero mantiene il supporto centrale e riduce tensioni precoci.",
  "kings-indian": "Il Nero concede il centro per poi preparare un contrattacco con i pedoni.",
  "nimzo-indian": "Il Nero usa la coppia degli alfieri e la pressione sui tempi centrali.",
};

const GENERAL_MOVE_NOTES: Record<string, string> = {
  e4: "Contesta subito il centro con il pedone di re.",
  d4: "Occupa il centro e apre linee per i pezzi.",
  c4: "Allarga il controllo centrale mantenendo flessibilità.",
  Nf3: "Sviluppa un cavallo verso una casa utile e controlla il centro.",
  Nc3: "Sviluppa il cavallo senza perdere tempi.",
  Nf6: "Sviluppa il cavallo mantenendo una buona presenza nel centro.",
  Bc4: "Colloca l'alfiere su una diagonale attiva.",
  Bb5: "L'alfiere crea pressione lungo la diagonale verso il centro.",
  Bf4: "L'alfiere esce su una diagonale utile senza affrettare i pedoni.",
  OOO: "Porta il re in sicurezza sul lato di donna.",
  "O-O": "Porta il re in sicurezza sul lato di re.",
  exd4: "Risolvi la tensione centrale cambiando pedoni.",
  cxd4: "Consolida o contesta il centro secondo la struttura.",
  dxe4: "Cambia i pedoni al centro e facilita lo sviluppo.",
  exd5: "Risolve la tensione centrale mantenendo tempi utili.",
};

export function getOpeningIntroduction(opening: Opening): string {
  return OPENING_INTRODUCTIONS[opening.id]
    ?? "Questa linea mostra in forma prudente come sviluppare i pezzi e gestire il centro.";
}

export function getMoveExplanation(opening: Opening, ply: number, san: string): string {
  if (ply === 0) return getOpeningIntroduction(opening);
  return GENERAL_MOVE_NOTES[san]
    ?? "Mantieni lo sviluppo ordinato e valuta la risposta del centro prima di continuare.";
}
