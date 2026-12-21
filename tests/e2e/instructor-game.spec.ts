import { Chess, type Move } from "chess.js";
import { expect, test, type Locator, type Page } from "@playwright/test";

async function activate(page: Page, locator: Locator, isMobile: boolean) {
  if (isMobile) {
    await locator.tap();
  } else {
    await locator.click();
  }
}

function findPawnAttackedPieceMove(chess: Chess): Move | null {
  for (const move of chess.moves({ verbose: true })) {
    if (move.color !== "w" || move.piece === "p" || move.piece === "k") continue;
    const file = move.to.charCodeAt(0) - 96;
    const rank = Number(move.to[1]);
    for (const pawnFile of [file - 1, file + 1]) {
      if (pawnFile < 1 || pawnFile > 8) continue;
      const pawnSquare = `${String.fromCharCode(96 + pawnFile)}${rank + 1}`;
      const piece = chess.get(pawnSquare as Parameters<Chess["get"]>[0]);
      if (piece?.type === "p" && piece.color === "b") return move;
    }
  }
  return null;
}

test.describe("instructor mode", () => {
  test.setTimeout(120_000);

  test("no clock or time selector", async ({ page }) => {
    await page.goto("/gioca/istruttore");
    await expect(page.locator(".time-control-trigger")).toHaveCount(0);
    await expect(page.locator(".player-clock")).toHaveCount(0);
  });

  test("guided mistake, bot reply, and new game", async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== "Desktop Chrome", "Desktop-only guided instructor flow");
    const consoleErrors: string[] = [];
    page.on("console", (message) => {
      if (message.type() === "error") consoleErrors.push(message.text());
    });

    await page.goto("/gioca/istruttore");
    await activate(page, page.getByRole("button", { name: "Bianco" }), false);
    await activate(page, page.getByRole("button", { name: "Gioca", exact: true }), false);

    await activate(page, page.locator('[data-square="e2"]'), false);
    await activate(page, page.locator('[data-square="e4"]'), false);
    await expect(page.locator(".move-row").first().locator(".move-san").first()).toContainText("e4");
    await expect(page.getByText("Muove il Bianco", { exact: false }).first()).toBeVisible({ timeout: 30_000 });

    await activate(page, page.locator('[data-square="g1"]'), false);
    await activate(page, page.locator('[data-square="f3"]'), false);
    await expect(page.getByText("Muove il Bianco", { exact: false }).first()).toBeVisible({ timeout: 30_000 });

    await expect(page.locator(".move-san .move-review-symbol").first()).toBeVisible({ timeout: 30_000 });
    await expect(page.locator(".guard-banner")).toHaveCount(0);
    await expect(page.getByText("Motore non disponibile")).toHaveCount(0);

    const chess = new Chess();
    const sanMoves = await page.locator(".move-san").evaluateAll((elements) =>
      elements.map((element) =>
        element.childNodes[0]?.textContent?.trim() ?? "",
      ).filter(Boolean),
    );
    for (const san of sanMoves) {
      try {
        chess.move(san);
      } catch {
        break;
      }
    }
    const mistake = findPawnAttackedPieceMove(chess);
    expect(mistake).not.toBeNull();
    await activate(page, page.locator(`[data-square="${mistake!.from}"]`), false);
    await activate(page, page.locator(`[data-square="${mistake!.to}"]`), false);

    await expect(page.locator('.guard-banner[role="alert"]')).toContainText("Errore", { timeout: 30_000 });
    await expect(page.getByRole("button", { name: "Rifai la mossa" })).toBeVisible();
    await expect(page.getByRole("button", { name: "Gioca comunque" })).toBeVisible();
    await expect(page.locator(".instructor-card")).not.toContainText("Meglio");
    await expect(page.locator(".header-status")).not.toContainText("Il bot sta pensando");

    await activate(page, page.getByRole("button", { name: "Rifai la mossa" }), false);
    const sanCountBeforeReply = await page.locator(".move-san").count();
    await activate(page, page.locator('[data-square="f1"]'), false);
    await activate(page, page.locator('[data-square="c4"]'), false);
    await expect
      .poll(async () => page.locator(".move-san").count(), { timeout: 30_000 })
      .toBeGreaterThan(sanCountBeforeReply);
    await expect(page.getByText("Motore non disponibile")).toHaveCount(0);
    expect(consoleErrors.join("\n")).not.toContain("EngineCancelledError");

    await activate(page, page.getByRole("button", { name: "Nuova partita" }), false);
    await activate(page, page.getByRole("button", { name: "Bianco" }), false);
    await activate(page, page.getByRole("button", { name: "Gioca", exact: true }), false);
    await activate(page, page.locator('[data-square="d2"]'), false);
    await activate(page, page.locator('[data-square="d4"]'), false);
    await expect(page.getByText("Muove il Bianco", { exact: false }).first()).toBeVisible({ timeout: 30_000 });
  });

  test("mobile settings and instructor panel", async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== "Mobile Chrome", "Mobile-only smoke");
    await page.goto("/gioca/istruttore");
    await expect(page.locator("#instructor-elo")).toBeVisible();
    await activate(page, page.getByRole("button", { name: "Bianco" }), true);
    await activate(page, page.getByRole("button", { name: "Gioca", exact: true }), true);
    await expect(page.locator(".instructor-card")).toBeVisible();
  });
});

test("simple bot has no instructor and uses the canonical Stockfish files", async ({ page }) => {
  const stockfishRequests: { url: string; status: number | null }[] = [];
  page.on("request", (request) => {
    if (request.url().toLowerCase().includes("stockfish")) stockfishRequests.push({ url: request.url(), status: null });
  });
  page.on("response", (response) => {
    if (response.url().toLowerCase().includes("stockfish")) {
      const item = stockfishRequests.find((request) => request.url === response.url());
      if (item) item.status = response.status();
    }
  });

  await page.goto("/gioca/bot");
  await expect(page.locator(".instructor-card")).toHaveCount(0);
  await page.getByRole("button", { name: "Bianco" }).click();
  await page.getByRole("button", { name: "Gioca", exact: true }).click();
  await page.locator('[data-square="e2"]').click();
  await page.locator('[data-square="e4"]').click();
  await expect(page.getByText("Muove il Bianco", { exact: false }).first()).toBeVisible({ timeout: 30_000 });

  for (const request of stockfishRequests) {
    expect(request.url).toMatch(/\/stockfish\/stockfish\.(js|wasm)$/);
    expect(request.status).toBe(200);
  }
});

test("local game makes no engine or instructor requests", async ({ page }) => {
  const forbiddenRequests: string[] = [];
  page.on("request", (request) => {
    if (request.url().toLowerCase().includes("stockfish")) forbiddenRequests.push(request.url());
  });

  await page.goto("/gioca/locale");
  await expect(page.locator(".instructor-card")).toHaveCount(0);
  await page.locator('[data-square="e2"]').click();
  await page.locator('[data-square="e4"]').click();
  await page.locator('[data-square="e7"]').click();
  await page.locator('[data-square="e5"]').click();
  await expect(page.locator(".move-row")).toHaveCount(1);
  expect(forbiddenRequests).toEqual([]);
});
