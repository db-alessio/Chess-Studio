import { expect, test } from "@playwright/test";

test("the play cards open their matching game routes", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator(".play-card-link")).toHaveCount(5);
  for (const name of ["Istruttore", "Amico", "Online"]) {
    await expect(page.locator(".play-card h3").filter({ hasText: new RegExp(`^${name}$`) })).toBeVisible();
  }
  await page.locator(".play-card-link").filter({ hasText: "Contro il bot" }).click();
  await expect(page).toHaveURL(/\/gioca\/bot$/);

  await page.goto("/");
  await page.locator(".play-card-link").filter({ hasText: "2 giocatori" }).click();
  await expect(page).toHaveURL(/\/gioca\/locale$/);
});

test("each route has Italian page metadata", async ({ page }) => {
  for (const [route, title] of [
    ["/", "Home | Chess Studio"],
    ["/analisi", "Analisi | Chess Studio"],
    ["/accedi", "Accedi | Chess Studio"],
    ["/storico", "Storico | Chess Studio"],
    ["/gioca", "Gioca | Chess Studio"],
    ["/gioca/istruttore", "Istruttore | Chess Studio"],
    ["/gioca/bot", "Gioca contro il bot | Chess Studio"],
    ["/gioca/locale", "Partita locale | Chess Studio"],
  ]) {
    await page.goto(route);
    await expect(page).toHaveTitle(title);
  }
});

test("the active navigation item follows the current route", async ({ page }, testInfo) => {
  await page.goto("/");
  const activeHome = testInfo.project.name === "Mobile Chrome"
    ? page.locator(".mobile-nav-link[aria-current='page']")
    : page.locator(".desktop-nav-link[aria-current='page']");
  await expect(activeHome).toHaveText("Home");

  await page.goto("/analisi");
  if (testInfo.project.name === "Mobile Chrome") {
    await expect(page.locator(".mobile-nav-link[aria-current='page']")).toContainText("Analisi");
  } else {
    await expect(page.locator(".desktop-nav-link[aria-current='page']")).toContainText("Analisi");
  }

  await page.goto("/gioca/istruttore");
  if (testInfo.project.name === "Mobile Chrome") {
    await expect(page.locator(".mobile-nav-link[aria-current='page']")).toContainText("Gioca");
  } else {
    await expect(page.locator(".desktop-nav-link[aria-current='page']")).toHaveText("Gioca");
  }

  await page.goto("/gioca/bot");
  if (testInfo.project.name === "Mobile Chrome") {
    await expect(page.locator(".mobile-nav-link[aria-current='page']")).toContainText("Gioca");
  } else {
    await expect(page.locator(".desktop-nav-link[aria-current='page']")).toHaveText("Gioca");
  }

  await page.goto("/gioca/locale");
  if (testInfo.project.name === "Mobile Chrome") {
    await expect(page.locator(".mobile-nav-link[aria-current='page']")).toContainText("Gioca");
  } else {
    await expect(page.locator(".desktop-nav-link[aria-current='page']")).toHaveText("Gioca");
  }
});

test("the play page lists all modes and keeps coming-soon modes disabled", async ({ page }) => {
  await page.goto("/gioca");
  await expect(page).toHaveTitle("Gioca | Chess Studio");
  await expect(page.locator(".play-preview-board")).toBeVisible();
  await expect(page.getByText("Avversario", { exact: true })).toBeVisible();
  await expect(page.getByText("Tu", { exact: true })).toBeVisible();
  await expect(page.locator(".play-mode-card")).toHaveCount(5);
  await expect(page.locator(".play-mode-card").nth(0)).toContainText("Istruttore");
  await expect(page.locator(".play-mode-card").nth(1)).toContainText("Contro il bot");
  await expect(page.locator(".play-mode-card").nth(2)).toContainText("2 giocatori");
  await expect(page.locator(".play-mode-card").nth(3)).toHaveAttribute("aria-disabled", "true");
  await expect(page.locator(".play-mode-card").nth(4)).toHaveAttribute("aria-disabled", "true");
  await expect(page.locator(".play-preview-board")).toHaveCSS("pointer-events", "none");
  await expect(page.locator('[data-square="e2"] [data-piece="wP"]')).toBeVisible();
  await expect(page.locator('[data-square="e4"] [data-piece="wP"]')).toHaveCount(0);
});

test("navigation asks before leaving a game with moves", async ({ page }) => {
  await page.goto("/gioca/locale");
  await page.locator('[data-square="e2"]').click();
  await page.locator('[data-square="e4"]').click();
  await expect(page.locator(".move-row")).toHaveCount(1);
  await page.waitForTimeout(100);

  await page.getByRole("link", { name: "Home", exact: true }).click();
  await expect(page.getByRole("dialog")).toContainText("Hai una partita in corso. Uscire?");
  await page.getByRole("button", { name: "Resta" }).click();
  await expect(page).toHaveURL(/\/gioca\/locale$/);

  await page.getByRole("link", { name: "Home", exact: true }).click();
  await page.getByRole("button", { name: "Esci" }).click();
  await expect(page).toHaveURL("/");
});

test("navigation does not ask before the first move", async ({ page }) => {
  await page.goto("/gioca/locale");
  await page.getByRole("link", { name: "Home", exact: true }).click();
  await expect(page).toHaveURL("/");
  await expect(page.getByRole("dialog")).toHaveCount(0);
});
