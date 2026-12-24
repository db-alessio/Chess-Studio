<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

## Struttura

features/
instructor/   # commenti a ogni mossa, guardia sugli errori, apertura scelta

## Anti-cheating

L'istruttore è disattivato nelle partite contro persone.

## Regole UI

- Gerarchia: in ogni schermata un solo pulsante primario pieno; gli altri sono con bordo o solo testo.
- Ordine: prima l'azione principale, poi "riprendi da dove eri", poi migliorare e statistiche, infine le opzioni.
- Scala dei testi: 12, 14, 16, 18, 24, 32 px. 12 solo per informazioni secondarie brevi. Un solo h1 per pagina, il più grande.
- Spaziature su griglia di 4 px (4, 8, 12, 16, 24, 32). Elementi collegati vicini, gruppi distinti più distanti.
- Profondità su tre livelli: sfondo, pannello piatto, elemento in evidenza con ombra. Non dare a tutto lo stesso riquadro.
- Non ripetere nel contenuto i link già presenti nella navigazione, salvo scorciatoie a un'azione precisa.
- Controlli di almeno 44 px, focus visibile, contrasto testo almeno 4,5:1, informazioni mai affidate solo al colore.

## Regole comuni

- L'interfaccia utente è in italiano; nomi di file, simboli, identificatori, variabili e commenti nel codice sono in inglese.
- Nessuna nuova dipendenza senza spiegare perché serve e quale problema risolve.
- Implementare solo funzioni richieste: nessuna funzionalità, opzione o astrazione non richiesta.
- Nessun segreto nel repository. La service role key non può mai essere inclusa o esposta nel client.
- Tutti i controlli touch hanno dimensione minima di 44px.
- A 1280x720 la scacchiera deve essere interamente visibile, senza scroll.
- Motore e teoria non sono disponibili durante le partite contro persone.
- A fine lavoro eseguire lint, typecheck e test. Non eseguire test:e2e: lo lancia l'utente.
