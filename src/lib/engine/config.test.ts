import { readFileSync } from "node:fs";
import { basename } from "node:path";
import { describe, expect, it } from "vitest";
import { STOCKFISH_SCRIPT_URL } from "./config";

describe("Stockfish script configuration", () => {
  it("keeps the copy script and worker URL aligned", () => {
    const copyScript = readFileSync("scripts/copy-stockfish.mjs", "utf8");
    expect(copyScript).toContain(basename(STOCKFISH_SCRIPT_URL));
  });
});
