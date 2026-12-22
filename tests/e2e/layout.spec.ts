import { expect, test } from "@playwright/test";

test("the home page does not contain a chessboard", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("group", { name: "Scacchiera" })).toHaveCount(0);
});

test("the theme persists after reload", async ({ page }) => {
  await page.goto("/impostazioni");
  await page.getByRole("button", { name: "Chiaro", exact: true }).click();
  await expect(page.locator("html")).not.toHaveClass(/(?:^|\s)dark(?:\s|$)/);
  await page.reload();
  await expect(page.locator("html")).not.toHaveClass(/(?:^|\s)dark(?:\s|$)/);
});

test("the complete board fits in a 1280x720 viewport", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "Desktop Chrome", "Desktop viewport check");
  await page.setViewportSize({ width: 1280, height: 720 });
  await page.goto("/gioca/bot");
  await page.waitForLoadState("networkidle");

  const board = page.getByRole("group", { name: "Scacchiera" });
  await expect(board).toBeVisible();

  const bounds = await board.boundingBox();
  expect(bounds).not.toBeNull();
  expect(bounds!.x).toBeGreaterThanOrEqual(0);
  expect(bounds!.y).toBeGreaterThanOrEqual(0);
  expect(bounds!.x + bounds!.width).toBeLessThanOrEqual(1280);
  expect(bounds!.y + bounds!.height).toBeLessThanOrEqual(720);
});

test("the instructor board and evaluation bar fit in a 1280x720 viewport", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "Desktop Chrome", "Desktop viewport check");
  await page.setViewportSize({ width: 1280, height: 720 });
  await page.goto("/gioca/istruttore");
  await page.waitForLoadState("networkidle");
  await page.getByRole("button", { name: "Gioca", exact: true }).click();

  const board = page.getByRole("group", { name: "Scacchiera" });
  await expect(board).toBeVisible();
  await expect(page.locator(".instructor-board-with-eval .eval-bar")).toBeVisible();

  const boardBounds = await board.boundingBox();
  const barBounds = await page.locator(".instructor-board-with-eval .eval-bar").boundingBox();
  expect(boardBounds).not.toBeNull();
  expect(barBounds).not.toBeNull();
  expect(boardBounds!.x).toBeGreaterThanOrEqual(0);
  expect(boardBounds!.y).toBeGreaterThanOrEqual(0);
  expect(boardBounds!.x + boardBounds!.width).toBeLessThanOrEqual(1280);
  expect(boardBounds!.y + boardBounds!.height).toBeLessThanOrEqual(720);
  expect(barBounds!.y).toBeGreaterThanOrEqual(0);
  expect(barBounds!.y + barBounds!.height).toBeLessThanOrEqual(720);
});
