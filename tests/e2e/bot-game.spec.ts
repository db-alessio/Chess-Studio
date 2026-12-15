import { expect, test, type Locator, type Page } from "@playwright/test";

async function activate(page: Page, locator: Locator, isMobile: boolean) {
  if (isMobile) {
    await locator.tap();
  } else {
    await locator.click();
  }
}

async function chooseBotMode(page: Page, color: "Bianco" | "Nero", isMobile: boolean) {
  await activate(page, page.getByRole("button", { name: "Contro il bot" }), isMobile);
  await activate(page, page.getByRole("button", { name: color }), isMobile);
  await activate(
    page,
    page
      .getByRole("tabpanel", { name: "Nuova partita" })
      .getByRole("button", { name: "Gioca", exact: true }),
    isMobile,
  );
}

test("the bot responds when the player is white", async ({ page }, testInfo) => {
  const isMobile = testInfo.project.name === "Mobile Chrome";
  await page.goto("/");
  await page.waitForLoadState("networkidle");
  await chooseBotMode(page, "Bianco", isMobile);

  await activate(page, page.locator('[data-square="e2"]'), isMobile);
  await activate(page, page.locator('[data-square="e4"]'), isMobile);

  await expect(
    page.locator(".header-status").filter({ hasText: "Il bot sta pensando" }),
  ).toBeVisible();
  await expect(page.getByRole("status").filter({ hasText: "Muove il Bianco" })).toBeVisible({
    timeout: 15_000,
  });
  await expect(page.locator(".move-row").first().locator(".move-san").nth(1)).not.toHaveText("…");

  await activate(page, page.getByRole("button", { name: "Annulla" }), isMobile);
  await expect(page.locator(".move-row")).toHaveCount(0);
  await expect(page.getByText("La prima mossa è tutta vostra.", { exact: true })).toBeVisible();
});

test("the bot opens when the player is black", async ({ page }, testInfo) => {
  const isMobile = testInfo.project.name === "Mobile Chrome";
  await page.goto("/");
  await page.waitForLoadState("networkidle");
  await chooseBotMode(page, "Nero", isMobile);

  await expect(page.getByRole("status").filter({ hasText: "Muove il Nero" })).toBeVisible({
    timeout: 15_000,
  });
  await expect(page.locator(".move-row").first().locator(".move-san").first()).not.toHaveText("");

  await activate(page, page.locator('[data-square="e7"]'), isMobile);
  await activate(page, page.locator('[data-square="e5"]'), isMobile);

  await expect(
    page.locator(".header-status").filter({ hasText: "Il bot sta pensando" }),
  ).toBeVisible();
  await expect(page.getByRole("status").filter({ hasText: "Muove il Nero" })).toBeVisible({
    timeout: 15_000,
  });
  await expect(page.locator(".move-row").first().locator(".move-san").nth(1)).not.toHaveText("…");
});
