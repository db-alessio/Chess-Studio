import { copyFileSync, existsSync, mkdirSync, readdirSync } from "node:fs";
import { join } from "node:path";

// Copia la build "lite single-thread" di Stockfish da node_modules a public/stockfish,
// così il Worker la serve come file statico (nessun header COOP/COEP richiesto).
const root = join("node_modules", "stockfish");
if (!existsSync(root)) {
  console.warn("[stockfish] pacchetto non installato, salto la copia.");
  process.exit(0);
}

const dirs = ["bin", "src", "."].map((d) => join(root, d)).filter(existsSync);
const files = dirs.flatMap((dir) => readdirSync(dir).map((name) => join(dir, name)));
const candidates = files.filter((f) => f.endsWith(".js") && /lite-single/.test(f));
const js = candidates[0];
const wasm = js?.replace(/\.js$/, ".wasm");

if (!js || !wasm || !existsSync(wasm)) {
  console.error("[stockfish] build lite single-thread non trovata in node_modules/stockfish.");
  process.exit(1);
}

const out = join("public", "stockfish");
mkdirSync(out, { recursive: true });
copyFileSync(js, join(out, "stockfish.js"));
copyFileSync(wasm, join(out, "stockfish.wasm"));
console.log(`[stockfish] copiati ${js} e ${wasm} in ${out}`);
