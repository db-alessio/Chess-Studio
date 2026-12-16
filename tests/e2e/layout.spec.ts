import { expect, test } from "@playwright/test";

test("the home page does not contain a chessboard", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("group", { name: "Scacchiera" })).toHaveCount(0);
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
