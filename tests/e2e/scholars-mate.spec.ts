import { expect, test, type Locator, type Page } from "@playwright/test";

async function activate(page: Page, locator: Locator, isMobile: boolean) {
  if (isMobile) {
    await locator.tap();
  } else {
    await locator.click();
  }
}

test("plays Scholar's Mate to checkmate", async ({ page }, testInfo) => {
  const isMobile = testInfo.project.name === "Mobile Chrome";
  await page.goto("/");

  await expect(page.getByRole("heading", { name: "La scacchiera è vostra." })).toBeVisible();

  for (const [from, to] of [
    ["e2", "e4"],
    ["e7", "e5"],
    ["d1", "h5"],
    ["b8", "c6"],
    ["f1", "c4"],
    ["g8", "f6"],
    ["h5", "f7"],
  ]) {
    await activate(page, page.locator(`[data-square="${from}"]`), isMobile);
    await activate(page, page.locator(`[data-square="${to}"]`), isMobile);
  }

  await expect(page.getByRole("status").filter({ hasText: "Scacco matto" })).toBeVisible();
  await expect(page.getByText("Qxf7#", { exact: true })).toBeVisible();
  await expect(page.getByText("Vincitore")).toBeVisible();
});

test("promotes a pawn and undoes the promotion", async ({ page }, testInfo) => {
  const isMobile = testInfo.project.name === "Mobile Chrome";
  await page.goto("/");

  for (const [from, to] of [
    ["a2", "a4"],
    ["b7", "b5"],
    ["a4", "b5"],
    ["h7", "h6"],
    ["b5", "b6"],
    ["h6", "h5"],
    ["b6", "b7"],
    ["b8", "c6"],
    ["b7", "b8"],
  ]) {
    await activate(page, page.locator(`[data-square="${from}"]`), isMobile);
    await activate(page, page.locator(`[data-square="${to}"]`), isMobile);
  }

  await expect(page.getByRole("dialog")).toBeVisible();
  await activate(page, page.getByRole("button", { name: "Promuovi a Cavallo" }), isMobile);
  await expect(page.locator('[data-square="b8"] [data-piece="wN"]')).toBeVisible();
  await expect(page.getByText("b8=N", { exact: true })).toBeVisible();

  await activate(page, page.getByRole("button", { name: "Annulla" }), isMobile);
  await expect(page.locator('[data-square="b7"] [data-piece="wP"]')).toBeVisible();
  await expect(page.locator('[data-square="b8"] [data-piece="wN"]')).toHaveCount(0);
});
