import { expect, test } from "@playwright/test";

test("the complete board fits in a 1280x720 viewport", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "Desktop Chrome", "Desktop viewport check");
  await page.setViewportSize({ width: 1280, height: 720 });
  await page.goto("/");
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
