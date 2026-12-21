import { expect, test } from "@playwright/test";

test("auth and history are clearly disabled without Supabase", async ({ page }) => {
  await page.goto("/accedi");
  await expect(page.getByText("Accesso e storico non sono configurati su questo ambiente.")).toBeVisible();

  await page.goto("/storico");
  await expect(page.getByText("Accesso e storico non sono configurati su questo ambiente.")).toBeVisible();
});

test("finished local game has no save row without Supabase", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name === "Mobile Chrome", "verified on desktop");
  await page.goto("/gioca/locale");
  for (const [from, to] of [["f2", "f3"], ["e7", "e5"], ["g2", "g4"], ["d8", "h4"]]) {
    await page.locator(`[data-square="${from}"]`).click();
    await page.locator(`[data-square="${to}"]`).click();
  }
  await expect(page.getByText("Partita salvata nello storico")).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Analizza partita" })).toBeVisible();
});

test("real Supabase history flow", async ({ page }) => {
  test.skip(
    process.env.E2E_SUPABASE !== "1" ||
      !process.env.E2E_USER_EMAIL ||
      !process.env.E2E_USER_PASSWORD,
    "richiede E2E_SUPABASE=1 e credenziali E2E",
  );
  await page.goto("/accedi");
  await page.getByLabel("Email").fill(process.env.E2E_USER_EMAIL ?? "");
  await page.getByLabel("Password").fill(process.env.E2E_USER_PASSWORD ?? "");
  await page.getByRole("button", { name: "Accedi", exact: true }).click();
  await page.goto("/storico");
  await expect(page).toHaveURL(/\/storico$/);
});
