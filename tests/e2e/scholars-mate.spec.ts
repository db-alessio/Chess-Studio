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

  await expect(page.getByRole("status")).toContainText("Scacco matto");
  await expect(page.getByText("Qxf7#", { exact: true })).toBeVisible();
  await expect(page.getByText("Vincitore")).toBeVisible();
});
