# Chess Studio

Chess Studio is a local, two-player chess game for one device. It uses `chess.js`
for legal move generation and game rules. No account, server, engine, or clock is
required.

## Requirements

- Node.js 20.9 or newer
- npm

## Start the app

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Players take turns on the
same board using click/tap or drag and drop. The game supports legal-move
highlights, promotion, move history, undo, board rotation, and game outcomes.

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
