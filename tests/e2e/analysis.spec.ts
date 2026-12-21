import { Chess } from "chess.js";
import { expect, test } from "@playwright/test";
import { RANK_INFO } from "../../src/lib/chess";

test.setTimeout(120_000);

test("PGN paste analyses Fool's mate and summary", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name === "Mobile Chrome", "flow verified on desktop");
  const errors: string[] = [];
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });

  await page.goto("/analisi");
  await page.getByLabel("Incolla qui il PGN").fill("1. f3 e5 2. g4 Qh4#");
  await page.getByRole("button", { name: "Analizza", exact: true }).click();
  await expect(page.getByText("Analisi completata")).toBeVisible({ timeout: 120_000 });
  await expect(page.locator(".analysis-move-row button")).toHaveCount(4);
  await expect(page.locator(".analysis-move-row button").filter({ hasText: "g4" })).toContainText(RANK_INFO.mistake.symbol);
  await page.getByRole("tab", { name: "Riepilogo" }).click();
  await expect(page.locator(".analysis-summary")).toContainText("Precisione (stima)");
  expect(errors).toEqual([]);
});

test("keyboard and move navigation change the selected ply", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name === "Mobile Chrome", "flow verified on desktop");
  await page.goto("/analisi");
  await page.getByLabel("Incolla qui il PGN").fill("1. f3 e5 2. g4 Qh4#");
  await page.getByRole("button", { name: "Analizza", exact: true }).click();
  await expect(page.getByText("Analisi completata")).toBeVisible({ timeout: 120_000 });

  await page.keyboard.press("Home");
  await page.keyboard.press("ArrowRight");
  await expect(page.locator(".analysis-move-row button[aria-current='true']")).toBeVisible();
  await page.keyboard.press("End");
  await expect(page.locator(".analysis-move-row button[aria-current='true']")).toBeVisible();
  await page.locator(".analysis-move-row button").filter({ hasText: "g4" }).click();
  await expect(page.locator(".analysis-move-row button").filter({ hasText: "g4" })).toHaveAttribute("aria-current", "true");
});

test("invalid PGN does not request Stockfish", async ({ page }) => {
  const stockfishRequests: string[] = [];
  page.on("request", (request) => {
    if (request.url().toLowerCase().includes("stockfish")) stockfishRequests.push(request.url());
  });
  await page.goto("/analisi");
  await page.getByLabel("Incolla qui il PGN").fill("");
  await page.getByRole("button", { name: "Analizza", exact: true }).click();
  await expect(page.locator(".analysis-error")).toContainText("vuoto");

  await page.getByLabel("Incolla qui il PGN").fill("1. e4 Qz9");
  await page.getByRole("button", { name: "Analizza", exact: true }).click();
  await expect(page.locator(".analysis-error")).toContainText("illegale");
  expect(stockfishRequests).toEqual([]);
});

test("finished local game hands over to analysis", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name === "Mobile Chrome", "flow verified on desktop");
  await page.goto("/gioca/locale");
  for (const fromTo of ["f2f3", "e7e5", "g2g4", "d8h4"]) {
    await page.locator(`[data-square="${fromTo.slice(0, 2)}"]`).click();
    await page.locator(`[data-square="${fromTo.slice(2)}"]`).click();
  }
  await expect(page.getByRole("button", { name: "Analizza partita" })).toBeVisible();
  await page.getByRole("button", { name: "Analizza partita" }).click();
  await expect(page).toHaveURL(/\/analisi$/);
  await expect(page.locator(".analysis-move-row button")).toHaveCount(4);
  await expect(page.getByText("Analisi completata")).toBeVisible({ timeout: 120_000 });
});

test("game in progress has no analyse button", async ({ page }) => {
  await page.goto("/gioca/locale");
  await page.locator('[data-square="e2"]').click();
  await page.locator('[data-square="e4"]').click();
  await expect(page.getByRole("button", { name: "Analizza partita" })).toHaveCount(0);
});

test("cancel and resume keep partial results", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name === "Mobile Chrome", "desktop cancellation");
  const chess = new Chess();
  const san: string[] = [];
  for (let ply = 0; ply < 20 && !chess.isGameOver(); ply += 1) {
    const move = chess.moves()[0];
    if (!move) break;
    san.push(move);
    chess.move(move);
  }
  await page.goto("/analisi");
  await page.getByLabel("Incolla qui il PGN").fill(san.map((move, index) =>
    `${index % 2 === 0 ? `${Math.floor(index / 2) + 1}. ` : ""}${move}`,
  ).join(" "));
  await page.getByRole("button", { name: "Analizza", exact: true }).click();
  await page.getByRole("button", { name: "Annulla" }).click({ timeout: 120_000 });
  await expect(page.getByText("Analisi annullata")).toBeVisible();
  await expect.poll(() => page.locator(".analysis-move-row button").count()).toBeGreaterThan(0);
  await expect(page.getByRole("button", { name: "Riprendi" })).toBeVisible();
});

test("mobile analysis has no horizontal overflow and 44px navigation", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "Mobile Chrome", "mobile smoke");
  await page.goto("/analisi");
  await page.getByLabel("Incolla qui il PGN").fill("1. e4 e5");
  await page.getByRole("button", { name: "Analizza", exact: true }).click();
  await expect(page.getByRole("tab", { name: "Mosse" })).toBeVisible();
  await page.getByRole("tab", { name: "Grafico" }).click();
  await page.getByRole("tab", { name: "Riepilogo" }).click();
  const overflow = await page.evaluate(() =>
    document.documentElement.scrollWidth <= document.documentElement.clientWidth,
  );
  expect(overflow).toBe(true);
  for (const name of ["Prima posizione", "Precedente", "Successiva", "Ultima posizione"]) {
    const box = await page.getByRole("button", { name, exact: true }).boundingBox();
    expect(box?.height).toBeGreaterThanOrEqual(44);
  }
});
