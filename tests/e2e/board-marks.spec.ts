import { expect, test, type Page } from "@playwright/test";

async function squareCenter(page: Page, square: string) {
  const box = await page.locator(`[data-square="${square}"]`).boundingBox();
  if (!box) throw new Error(`Casella non trovata: ${square}`);
  return { x: box.x + box.width / 2, y: box.y + box.height / 2 };
}

async function rightDrag(page: Page, from: string, to: string) {
  const start = await squareCenter(page, from);
  const end = await squareCenter(page, to);
  await page.mouse.move(start.x, start.y);
  await page.mouse.down({ button: "right" });
  await page.mouse.move(end.x, end.y, { steps: 4 });
  await page.mouse.up({ button: "right" });
}

async function rightClick(page: Page, square: string) {
  const point = await squareCenter(page, square);
  await page.mouse.click(point.x, point.y, { button: "right" });
}

async function arrowCount(page: Page) {
  return page.locator("svg").evaluateAll((svgs) =>
    svgs.filter((svg) => svg.querySelector("line, polygon, marker")).length,
  );
}

async function squareBackground(page: Page, square: string) {
  return page.locator(`[data-square="${square}"]`).evaluate((element) =>
    getComputedStyle(element.querySelector(":scope > div") ?? element).backgroundImage,
  );
}

test.beforeEach(async ({ page }, testInfo) => {
  test.skip(testInfo.project.name === "Mobile Chrome", "serve il tasto destro");
  await page.goto("/gioca/locale");
});

test("right drag draws an arrow and left click clears it", async ({ page }) => {
  const errors: string[] = [];
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });

  await rightDrag(page, "e2", "e4");
  await expect.poll(() => arrowCount(page)).toBeGreaterThan(0);
  await page.mouse.click((await squareCenter(page, "a1")).x, (await squareCenter(page, "a1")).y);
  await expect.poll(() => arrowCount(page)).toBe(0);
  expect(errors).toEqual([]);
});

test("right click toggles a square mark", async ({ page }) => {
  await rightClick(page, "d4");
  await expect.poll(() => squareBackground(page, "d4")).not.toBe("none");
  await rightClick(page, "d4");
  await expect.poll(() => squareBackground(page, "d4")).toBe("none");
});

test("a move clears arrows and square marks", async ({ page }) => {
  await rightDrag(page, "e2", "e4");
  await rightClick(page, "d4");
  await expect.poll(() => arrowCount(page)).toBeGreaterThan(0);
  await expect.poll(() => squareBackground(page, "d4")).not.toBe("none");

  await page.locator('[data-square="e2"]').click();
  await page.locator('[data-square="e4"]').click();

  await expect(page.locator(".move-row")).toHaveCount(1);
  await expect.poll(() => arrowCount(page)).toBe(0);
  await expect.poll(() => squareBackground(page, "d4")).toBe("none");
});

test("left click clears square marks", async ({ page }) => {
  await rightClick(page, "d4");
  await expect.poll(() => squareBackground(page, "d4")).not.toBe("none");
  await page.locator('[data-square="a1"]').click();
  await expect.poll(() => squareBackground(page, "d4")).toBe("none");
});

test("right click does not select or move a piece", async ({ page }) => {
  await rightClick(page, "e2");
  await page.locator('[data-square="e4"]').click();
  await expect(page.locator(".move-row")).toHaveCount(0);
});

test("bot thinking keeps annotations and does not change moves", async ({ page }) => {
  const errors: string[] = [];
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });
  await page.goto("/gioca/bot");
  await page.getByRole("button", { name: "Bianco" }).click();
  await page.getByRole("button", { name: "Gioca", exact: true }).click();
  await page.locator('[data-square="e2"]').click();
  await page.locator('[data-square="e4"]').click();

  await expect(page.locator(".header-status").filter({ hasText: "Il bot sta pensando" })).toBeVisible();
  await rightClick(page, "d4");
  await expect.poll(() => squareBackground(page, "d4")).not.toBe("none");
  await expect(page.locator(".move-row")).toHaveCount(1);

  await expect(page.getByText("Muove il Bianco", { exact: false }).first()).toBeVisible({
    timeout: 30_000,
  });
  await expect(page.locator(".move-row")).toHaveCount(1);
  expect(errors).toEqual([]);
});
