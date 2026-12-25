import { spawn } from "node:child_process";
import { delimiter, join } from "node:path";

if (process.platform === "win32") {
  const system32 = join(process.env.SystemRoot ?? "C:\\Windows", "System32");
  const pathEntries = (process.env.PATH ?? "").split(delimiter);
  if (!pathEntries.some((entry) => entry.toLowerCase() === system32.toLowerCase())) {
    process.env.PATH = [system32, process.env.PATH].filter(Boolean).join(delimiter);
  }
}

const playwright = spawn(
  process.execPath,
  [join("node_modules", "playwright", "cli.js"), "test", ...process.argv.slice(2)],
  { stdio: "inherit", env: process.env },
);

await new Promise((resolve) => {
  playwright.once("error", (error) => {
    console.error(error);
    resolve(1);
  });
  playwright.once("exit", (code) => resolve(code ?? 1));
}).then((code) => {
  process.exitCode = code;
});
