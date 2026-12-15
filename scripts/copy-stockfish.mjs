import { copyFile, mkdir } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const source = join(root, "node_modules", "stockfish", "bin");
const target = join(root, "public", "stockfish");
const files = [
  "stockfish-19-lite-single.js",
  "stockfish-19-lite-single.wasm",
];

await mkdir(target, { recursive: true });
await Promise.all(files.map((file) => copyFile(join(source, file), join(target, file))));
