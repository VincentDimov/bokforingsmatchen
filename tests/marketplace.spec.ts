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

/** Opens an inline confirmation and confirms it, retrying the first click until the page has hydrated. */
async function confirmAction(page: Page, trigger: string, confirm: string) {
  const confirmButton = page.getByRole("button", { name: confirm });
  await expect(async () => {
    await page.getByRole("button", { name: trigger }).click();
    await expect(confirmButton).toBeVisible({ timeout: 1_000 });
  }).toPass({ timeout: 20_000 });
  await confirmButton.click();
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

test("buyer creates an assignment from a category page and finds it in Mina uppdrag", async ({ page }) => {
  await page.goto("/uppdrag/bokforing/goteborg");
  await expect(page.locator("main h1")).toContainText("Göteborg");
  await page.getByRole("link", { name: "Få offerter från byråer i Göteborg" }).first().click();
  await expect(page).toHaveURL(/\/fa-offert\?tjanst=bookkeeping&ort=goteborg/);
  await expect(page.getByLabel("Löpande bokföring")).toBeChecked();
  await page.getByRole("button", { name: "Nästa steg" }).click();
  await page.locator("#company-name").fill("Kaffekollektivet AB");
  await page.getByRole("button", { name: "Nästa steg" }).click();
  await expect(page.locator("#lead-city")).toHaveValue("Göteborg");
  await page.locator("#lead-title").fill("Bokföring för nystartat kafé i Göteborg");
  await page.locator("#lead-details").fill("Vi har cirka 60 verifikationer i månaden och vill komma igång före årsskiftet.");
  await page.getByRole("button", { name: "Nästa steg" }).click();
  await page.locator("#lead-name").fill("Kim Testsson");
  await page.locator("#lead-email").fill("kim@example.test");
  await page.getByRole("button", { name: "Skicka förfrågan" }).click();

  await expect(page.getByTestId("quote-success")).toBeVisible();
  const reference = (await page.getByTestId("job-reference").textContent()) ?? "";
  expect(reference).toMatch(/^BM-\d{4}-\d+$/);

  await page.getByRole("link", { name: "Gå till Mina uppdrag" }).click();
  await expect(page).toHaveURL(/\/mina-uppdrag$/);
  const card = page.locator(".job-card", { hasText: "Bokföring för nystartat kafé i Göteborg" });
  await expect(card).toBeVisible();
  await expect(card).toContainText(reference);
  await card.getByRole("link").first().click();
  await expect(page).toHaveURL(/\/mina-uppdrag\/job-/);
  await expect(page.locator("main")).toContainText("Bokföring för nystartat kafé i Göteborg");
  await expect(page.getByTestId("job-status")).toContainText("Öppet för offerter");

  // The old leads key keeps receiving the submission for backwards compatibility.
  const leads = await page.evaluate(() => JSON.parse(window.localStorage.getItem("bokforingsmatchen-leads") ?? "[]") as Array<{ email?: string }>);
  expect(leads.some((lead) => lead.email === "kim@example.test")).toBe(true);
});

test("firm quotes on an assignment and the next firm meets the five-quote lock", async ({ page }) => {
  await signInAsAgency(page, "Räkna Rätt Studio");
  const card = page.getByTestId("agency-job").filter({ hasText: "Löpande bokföring för konsultbolag" });
  await expect(card).toContainText("4 av 5 offerter");
  await card.getByRole("link").first().click();
  // The first visit may wait for the dev server to compile the route.
  await expect(page).toHaveURL(/\/byra\/uppdrag\/seed-konsult-sthlm$/, { timeout: 30_000 });
  await expect(page.getByTestId("quote-count")).toContainText("4");
  // Buyer contact details stay hidden before acceptance.
  await expect(page.locator("main")).not.toContainText("@");

  await page.getByRole("button", { name: "Skicka offert" }).click();
  await expect(page.locator(".field-error[role='alert']").first()).toBeVisible();
  await page.getByLabel("Fast pris per månad").check();
  await page.locator("#quote-amount").fill("2400");
  await page.getByLabel("Månadsrapporter").check();
  await page.locator("#quote-message").fill("Vi har lång erfarenhet av konsultbolag och kan starta direkt.");
  await page.getByRole("button", { name: "Skicka offert" }).click();
  await expect(page.getByRole("heading", { name: "Offerten är skickad" })).toBeVisible();

  await page.goto("/byra/offerter");
  await expect(page.getByTestId("agency-quote").filter({ hasText: "Löpande bokföring för konsultbolag" })).toBeVisible();

  await signInAsAgency(page, "Öresund Ekonomistöd");
  await page.goto("/byra/uppdrag/seed-konsult-sthlm");
  await expect(page.getByTestId("quote-locked")).toBeVisible();
  await expect(page.getByRole("button", { name: "Skicka offert" })).toHaveCount(0);
});

test("legacy quote requests are migrated once and never deleted", async ({ page }) => {
  await page.goto("/");
  await page.evaluate(() => {
    window.localStorage.setItem("bokforingsmatchen-leads", JSON.stringify([{
      services: ["payroll"],
      businessType: "Aktiebolag",
      companyName: "Gammal Förfrågan AB",
      city: "Malmö",
      preferredAgency: "",
      employees: "5–15",
      details: "Sparad innan marknadsplatsen fanns.",
      name: "Alva Arkiv",
      email: "alva@example.test",
      phone: "",
      submittedAt: "2026-05-04T09:30:00.000Z",
    }]));
  });

  await page.goto("/mina-uppdrag");
  const migrated = page.locator(".job-card", { hasText: "Lönehantering i Malmö" });
  await expect(migrated).toHaveCount(1);
  await page.reload();
  await expect(page.locator(".job-card", { hasText: "Lönehantering i Malmö" })).toHaveCount(1);

  const stored = await page.evaluate(() => ({
    leads: JSON.parse(window.localStorage.getItem("bokforingsmatchen-leads") ?? "[]") as unknown[],
    migrated: JSON.parse(window.localStorage.getItem("bokforingsmatchen-leads-migrated") ?? "[]") as unknown[],
  }));
  expect(stored.leads).toHaveLength(1);
  expect(stored.migrated).toHaveLength(1);
});

test("demo data can be reset and all local data deleted", async ({ page, context }) => {
  await page.goto("/mina-uppdrag");
  await page.getByRole("button", { name: "Visa ett exempel med tre offerter" }).click();
  await expect(page).toHaveURL(/\/mina-uppdrag\/example-/);

  await page.goto("/mina-uppdrag");
  await expect(page.locator(".job-card").first()).toBeVisible();
  await confirmAction(page, "Återställ demodata", "Ja, återställ");
  await expect(page.locator(".data-controls-status")).toContainText("Demodatan är återställd");
  await expect(page.getByTestId("buyer-empty")).toBeVisible();

  await context.addCookies([{ name: "bokforingsmatchen-language", value: "sv", url: "http://127.0.0.1:3000" }]);
  await page.goto("/integritetspolicy#marknadsplats");
  await confirmAction(page, "Radera all lokal data", "Ja, radera allt");
  await expect(page.locator(".data-controls-status")).toContainText("All lokal data är raderad");
  const remaining = await page.evaluate(() => Object.keys(window.localStorage).filter((key) => key.startsWith("bokforingsmatchen-")));
  expect(remaining).toEqual([]);
  const cookies = await context.cookies();
  expect(cookies.some((cookie) => cookie.name === "bokforingsmatchen-language")).toBe(true);
});

test("switching language on marketplace pages keeps the URL and the local state", async ({ page }) => {
  await page.goto("/mina-uppdrag");
  await page.getByRole("button", { name: "Visa ett exempel med tre offerter" }).click();
  await expect(page.getByTestId("quote-comparison")).toContainText("31 800 kr");
  const url = page.url();

  await page.getByRole("button", { name: "Välj språk" }).click();
  await page.getByRole("group", { name: "Språk" }).getByRole("button", { name: "English" }).click();
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  expect(page.url()).toBe(url);
  await expect(page.getByTestId("quote-comparison")).toContainText("SEK 31,800");
  await expect(page.getByRole("button", { name: /Accept the quote from Räkna Rätt Studio/ })).toBeVisible();

  await page.goto("/uppdrag/bokforing");
  await expect(page.locator("main h1")).toHaveText("Get quotes for ongoing bookkeeping");
  await page.getByRole("button", { name: "Choose language" }).click();
  await page.getByRole("group", { name: "Language" }).getByRole("button", { name: "Svenska" }).click();
  await expect(page.locator("html")).toHaveAttribute("lang", "sv");
  await expect(page).toHaveURL(/\/uppdrag\/bokforing$/);
  await expect(page.locator("main h1")).toHaveText("Få offerter på löpande bokföring");
});

test("buyer saves a firm, finds it in Mina uppdrag and extends an assignment", async ({ page }) => {
  await page.goto("/foretag/rakna-ratt-studio");
  const save = page.getByRole("button", { name: "Spara Räkna Rätt Studio" });
  await expect(async () => {
    await save.click();
    await expect(page.getByRole("button", { name: "Ta bort Räkna Rätt Studio från sparade byråer" })).toHaveAttribute("aria-pressed", "true", { timeout: 1_000 });
  }).toPass({ timeout: 20_000 });

  await page.goto("/mina-uppdrag");
  const saved = page.getByRole("region", { name: "Sparade byråer" });
  await expect(saved.getByRole("link", { name: "Begär offert från Räkna Rätt Studio" })).toHaveAttribute("href", "/fa-offert?byra=rakna-ratt-studio");

  await page.getByRole("button", { name: "Visa ett exempel med tre offerter" }).click();
  await expect(page).toHaveURL(/\/mina-uppdrag\/example-/);
  const deadline = page.locator(".job-header .job-card-meta");
  const before = await deadline.textContent();
  await page.getByRole("button", { name: "Förläng med 14 dagar" }).click();
  await expect(deadline).not.toHaveText(before ?? "");
  await page.getByRole("button", { name: "Förläng med 14 dagar" }).click();
  await expect(page.getByRole("button", { name: "Förläng med 14 dagar" })).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Skriv ut jämförelsen" })).toBeVisible();
});

test("firm reuses its latest quote and its profile edit shows on the public profile", async ({ page }) => {
  await signInAsAgency(page, "Nivå Ekonomipartner");
  await page.goto("/byra/uppdrag/seed-start-lund");
  await page.getByRole("button", { name: "Fyll i från senaste offerten" }).click({ timeout: 30_000 });
  await expect(page.locator("#quote-amount")).not.toHaveValue("");
  await expect(page.locator("#quote-message")).not.toHaveValue("");

  await page.goto("/byra/profil");
  await page.locator("#profile-tagline").fill("Fast månadspris och svar samma dag");
  await page.getByRole("button", { name: "Spara profil och inställningar" }).click();
  await page.goto("/foretag/niva-ekonomipartner");
  await expect(page.locator(".profile-heading")).toContainText("Fast månadspris och svar samma dag");
});
