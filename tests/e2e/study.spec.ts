import { expect, test } from "@playwright/test";

test("studies openings from the study menu", async ({ page }) => {
  await page.goto("/studia");
  await expect(page.getByRole("heading", { name: "Scegli cosa studiare" })).toBeVisible();
  await page.getByRole("link", { name: "Aperture" }).click();
  await expect(page).toHaveURL(/\/studia\/aperture$/);
  await expect(page.getByRole("heading", { name: "Aperture" })).toBeVisible();
  await expect(page.getByRole("tab", { name: "Impara" })).toBeVisible();
  await expect(page.getByRole("tab", { name: "Allenati" })).toBeVisible();
});
