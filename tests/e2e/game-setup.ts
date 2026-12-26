import { expect, type Locator, type Page } from "@playwright/test";

export async function activate(page: Page, locator: Locator, isMobile: boolean) {
  if (isMobile) {
    await locator.tap();
  } else {
    await locator.click();
  }
}

export async function configureAndStartGame(
  page: Page,
  mode: "bot" | "instructor",
  color: "Bianco" | "Nero",
  isMobile: boolean,
) {
  await activate(page, page.getByRole("radio", { name: color }), isMobile);
  await activate(
    page,
    page
      .getByRole("tabpanel", { name: mode === "bot" ? "Scegli l'avversario" : "Nuova partita" })
      .getByRole("button", { name: mode === "bot" ? /Gioca contro/i : /Gioca con/i }),
    isMobile,
  );
  await expect(page.getByRole("region", { name: "Partita" })).toBeVisible();
}
