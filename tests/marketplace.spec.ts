import { expect, test, type Page } from "@playwright/test";

/**
 * End-to-end flows for the local quote marketplace. Every test starts with an
 * empty browser context, so the deterministic seed is created on first use.
 */

test.describe.configure({ timeout: 120_000 });

async function signInAsAgency(page: Page, agencyName: string) {
  await page.goto("/logga-in");
  await page.getByLabel("Välj byrå").selectOption({ label: agencyName });
  await page.getByRole("button", { name: "Fortsätt som byrå" }).click();
  await expect(page).toHaveURL(/\/byra\/uppdrag/);
}

test("buyer compares quotes, messages a firm, accepts, completes and reviews", async ({ page }) => {
  await page.goto("/mina-uppdrag");
  await expect(page.getByTestId("buyer-empty")).toBeVisible();
  await page.getByRole("button", { name: "Visa ett exempel med tre offerter" }).click();
  await expect(page).toHaveURL(/\/mina-uppdrag\/example-/);

  const table = page.getByTestId("quote-comparison");
  await expect(table.getByRole("columnheader")).toHaveCount(3);
  await expect(table).toContainText("Uppskattad årskostnad");
  await expect(table).toContainText("31 800 kr");

  await page.getByLabel("Sortera efter").selectOption("rating");
  await expect(table.getByRole("columnheader").first()).toContainText("Räkna Rätt Studio");

  await page.getByRole("button", { name: "Meddelanden med Nivå Ekonomipartner" }).click();
  await page.getByLabel("Skriv till Nivå Ekonomipartner").fill("Ingår bokslutet om vi väljer er?");
  await page.getByRole("button", { name: "Skicka meddelande" }).click();
  await expect(page.getByRole("list", { name: "Meddelanden med Nivå Ekonomipartner" })).toContainText("Ingår bokslutet om vi väljer er?");

  await page.getByRole("button", { name: "Acceptera offerten från Räkna Rätt Studio" }).click();
  await page.getByRole("button", { name: "Ja, acceptera offerten" }).click();
  await expect(page.getByTestId("job-status")).toHaveText("Byrå vald");
  await expect(table.getByText("Avböjd")).toHaveCount(2);
  await expect(table.getByText("Accepterad")).toHaveCount(1);

  await page.getByRole("button", { name: "Markera uppdraget som slutfört" }).click();
  await expect(page.getByTestId("job-status")).toHaveText("Slutfört");
  await page.getByRole("button", { name: "Publicera omdöme" }).click();
  await expect(page.locator(".field-error[role='alert']")).toContainText("Välj ett betyg");
  await page.getByLabel("5 stjärnor").check();
  await page.getByLabel("Ditt omdöme").fill("Mycket tydlig offert och snabb uppstart av bokföringen.");
  await page.getByRole("button", { name: "Publicera omdöme" }).click();
  await page.getByRole("link", { name: /Se omdömet på Räkna Rätt Studios profil/ }).click();
  await expect(page.getByRole("heading", { name: "Räkna Rätt Studio", level: 1 })).toBeVisible();
  await expect(page.locator("#omdomen")).toContainText("Mycket tydlig offert och snabb uppstart av bokföringen.");
});
