import { expect, test, type Locator, type Page } from "@playwright/test";

async function activate(page: Page, locator: Locator, isMobile: boolean) {
  if (isMobile) {
    await locator.tap();
  } else {
    await locator.click();
  }
}

async function configureBotGame(page: Page, color: "Bianco" | "Nero", isMobile: boolean) {
  await activate(page, page.getByRole("button", { name: color }), isMobile);
  await activate(
    page,
    page
      .getByRole("tabpanel", { name: "Scegli l'avversario" })
      .getByRole("button", { name: /Gioca contro/i }),
    isMobile,
  );
}

test("the bot responds when the player is white", async ({ page }, testInfo) => {
  const isMobile = testInfo.project.name === "Mobile Chrome";
  await page.goto("/gioca/bot");
  await page.waitForLoadState("networkidle");
  await configureBotGame(page, "Bianco", isMobile);

  await activate(page, page.locator('[data-square="e2"]'), isMobile);
  await activate(page, page.locator('[data-square="e4"]'), isMobile);

  await expect(page.locator(".move-row").first().locator(".move-san").nth(1)).not.toHaveText("…");

  await activate(page, page.getByRole("button", { name: "Annulla" }), isMobile);
  await expect(page.locator(".move-row")).toHaveCount(0);
  await expect(page.getByText("La prima mossa è tutta vostra.", { exact: true })).toBeVisible();
});

test("the bot opens when the player is black", async ({ page }, testInfo) => {
  const isMobile = testInfo.project.name === "Mobile Chrome";
  await page.goto("/gioca/bot");
  await page.waitForLoadState("networkidle");
  await configureBotGame(page, "Nero", isMobile);

  await expect(page.locator(".move-row").first().locator(".move-san").first()).not.toHaveText("");

  await activate(page, page.locator('[data-square="e7"]'), isMobile);
  await activate(page, page.locator('[data-square="e5"]'), isMobile);

  await expect(page.locator(".move-row").first().locator(".move-san").nth(1)).not.toHaveText("…");
});

test("bot accordion replaces the legacy card menu", async ({ page }) => {
  await page.goto("/gioca/bot");
  await page.waitForLoadState("networkidle");

  await expect(page.getByRole("button", { name: "Motore", exact: true })).toBeVisible();
  await expect(page.getByRole("radio", { name: /Pino/i })).toBeVisible();

  await page.getByRole("button", { name: "Motore", exact: true }).click();
  await expect(page.getByText("Elo:", { exact: false })).toBeVisible();
  await expect(page.getByRole("button", { name: "Massima", exact: true })).toBeVisible();
  await expect(page.locator(".opponent-row")).toHaveCount(0);
});

test("premoves play after the bot reply", async ({ page }, testInfo) => {
  const isMobile = testInfo.project.name === "Mobile Chrome";
  await page.goto("/gioca/bot");
  await page.waitForLoadState("networkidle");
  await configureBotGame(page, "Bianco", isMobile);

  await activate(page, page.locator('[data-square="e2"]'), isMobile);
  await activate(page, page.locator('[data-square="e4"]'), isMobile);
  await activate(page, page.locator('[data-square="g1"]'), isMobile);
  await activate(page, page.locator('[data-square="f3"]'), isMobile);

  await expect(page.locator(".move-row").nth(1).locator(".move-san").first()).toContainText("f3", {
    timeout: 20_000,
  });
});

test("the bot responds after starting a new game", async ({ page }, testInfo) => {
  const isMobile = testInfo.project.name === "Mobile Chrome";
  await page.goto("/gioca/bot");
  await page.waitForLoadState("networkidle");
  await activate(page, page.getByRole("radio", { name: "Bianco" }), isMobile);
  await activate(page, page.getByRole("button", { name: /Gioca contro/i }), isMobile);

  await activate(page, page.locator('[data-square="e2"]'), isMobile);
  await activate(page, page.locator('[data-square="e4"]'), isMobile);
  await expect(page.locator(".move-row").first().locator(".move-san").nth(1)).not.toHaveText("…", {
    timeout: 20_000,
  });

  await activate(page, page.getByRole("button", { name: "Nuova", exact: true }), isMobile);
  await activate(page, page.getByRole("radio", { name: "Bianco" }), isMobile);
  await activate(page, page.getByRole("button", { name: /Gioca contro/i }), isMobile);

  await activate(page, page.locator('[data-square="e2"]'), isMobile);
  await activate(page, page.locator('[data-square="e4"]'), isMobile);
  await expect(page.locator(".move-row").first().locator(".move-san").nth(1)).not.toHaveText("…", {
    timeout: 20_000,
  });
});
