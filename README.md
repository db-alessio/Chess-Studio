# Chess Studio

Chess Studio is a local chess app. It supports two players on one device or a
game against Stockfish in the browser. It uses `chess.js` for legal move
generation and game rules. No account, database, online service, or clock is
required.

## Modalità

- Istruttore: commenti su ogni mossa e guardia sugli errori.
- Bot: partita contro Stockfish senza commenti.
- Locale: due giocatori sullo stesso dispositivo.
- Amico e Online: in arrivo.

## Requirements

- Node.js 22.12 or newer
- npm 11 or newer

## Start the app

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Choose Istruttore, two players or play
against the bot, select your color and one of six levels, then use click/tap or
drag and drop. The game supports legal-move highlights, promotion, move history,
undo, board rotation, resignation, and game outcomes.

## Annotazioni sulla scacchiera

| Gesto | Effetto |
|---|---|
| Tasto destro + trascina | Disegna una freccia arancione |
| Tasto destro su una casella | Evidenzia o rimuove l'evidenziazione rossa |
| Click sinistro sulla scacchiera | Cancella frecce ed evidenziazioni |
| Mossa giocata | Cancella frecce ed evidenziazioni |

The `postinstall` and `predev` scripts copy the lite single-threaded Stockfish
worker from the npm package into `public/stockfish/`. Generated binaries are not
versioned.

## Analisi post partita

Puoi incollare o caricare un PGN locale su `/analisi`, oppure usare il pulsante
“Analizza partita” dopo una partita locale, contro il bot o con l'istruttore.
La profondità è fissata a 12, la precisione è una stima propria e non viene
salvata uno storico delle partite.

## Sicurezza

Il pulsante di analisi è disponibile solo a partita finita lato client. Quando
saranno disponibili partite online, la validità dovrà essere verificata lato
server e non può essere garantita esclusivamente dall'interfaccia.

## Supabase

Copia `NEXT_PUBLIC_SUPABASE_URL` e `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` da
Project Settings -> API / Connect del progetto Supabase nel file `.env.local`.
L'app usa la publishable key pubblica (non la service role key), adatta ai
client browser/App Router e più sicura da esporre. Senza entrambe le variabili
l'app continua a funzionare senza account e storico.

Le future partite contro persone useranno tabelle separate. Il server dovrà
verificare il risultato e il turno finale; l'analisi dovrà rifiutare una partita
ancora in corso senza affidarsi ai dati del browser.

## Checks

```bash
npm run lint
npm run typecheck
npm test
npx playwright install chromium
npm run test:e2e
npm run build
```

The Playwright Scholar's Mate test runs in desktop and mobile Chrome projects.
