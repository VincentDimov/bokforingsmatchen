import { expect, test } from "@playwright/test";

test.describe("critical user flows", () => {
  test("primary navigation and footer links resolve", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("link", { name: "Sök byrå" }).first().click();
    await expect(page.getByRole("heading", { name: /Hitta en redovisningsbyrå/ })).toBeVisible();
    await page.goto("/");
    await page.getByRole("link", { name: "Få gratis offert" }).first().click();
    await expect(page.getByRole("heading", { name: /Hitta rätt hjälp/ })).toBeVisible();
    await page.goto("/");
    await page.getByRole("link", { name: "Priskalkylator" }).first().click();
    await expect(page.getByRole("heading", { name: /Vad kan redovisningen kosta/ })).toBeVisible();
    await page.goto("/");
    await page.getByRole("link", { name: "Integritetspolicy" }).click();
    await expect(page.getByRole("heading", { name: "Integritetspolicy" })).toBeVisible();
  });

  test("directory filtering and profile navigation work", async ({ page }) => {
    await page.goto("/sok-byra");
    const before = await page.locator(".directory-results .agency-card").count();
    await page.locator("#agency-search").fill("Räkna Rätt");
    await expect(page.locator(".directory-results .agency-card")).toHaveCount(1);
    await page.locator("#city-filter").selectOption("stockholm");
    await expect(page.locator(".directory-results .agency-card")).toHaveCount(1);
    await page.locator("#service-filter").selectOption("bookkeeping");
    await expect(page.locator(".directory-results .agency-card")).toHaveCount(1);
    expect(before).toBeGreaterThan(1);
    await page.locator(".directory-results .agency-card").click();
    await expect(page.getByRole("heading", { name: "Räkna Rätt Studio" })).toBeVisible();
  });

  test("quote wizard validates, preserves state and submits locally", async ({ page }) => {
    await page.goto("/fa-offert");
    await page.getByRole("button", { name: "Nästa steg" }).click();
    await expect(page.locator(".field-error[role='alert']")).toContainText("Välj minst en tjänst");
    await page.getByLabel("Löpande bokföring").check();
    await page.getByRole("button", { name: "Nästa steg" }).click();
    await page.getByRole("button", { name: "Nästa steg" }).click();
    await page.locator("#lead-city").selectOption({ label: "Stockholm" });
    await page.getByRole("button", { name: "Nästa steg" }).click();
    await page.locator("#lead-name").fill("Testperson");
    await page.locator("#lead-email").fill("test@example.test");
    await page.getByRole("button", { name: "Skicka förfrågan" }).click();
    await expect(page.getByTestId("quote-success")).toBeVisible();
  });

  test("price calculator changes estimate", async ({ page }) => {
    await page.goto("/priskalkylator");
    const price = page.getByTestId("calculator-price");
    const initial = await price.textContent();
    await page.locator("#calc-supplierInvoices").fill("140");
    await expect(price).not.toHaveText(initial ?? "");
    await page.locator("#calc-supplierInvoices").fill("0");
    await expect(price).toBeVisible();
  });

  test("faq accordion opens and closes", async ({ page }) => {
    await page.goto("/");
    const question = page.getByRole("button", { name: /Hur fungerar det/ });
    await expect(question).toHaveAttribute("aria-expanded", "true");
    await question.click();
    await expect(question).toHaveAttribute("aria-expanded", "false");
  });

  test("knowledge bank filters categories and opens an imported article", async ({ page }) => {
    await page.goto("/kunskapsbanken");
    await expect(page.getByRole("heading", { name: "Artiklar för företagets ekonomi" })).toBeVisible();
    await expect(page.getByText("881 artiklar", { exact: true })).toBeVisible();
    const categories = page.getByRole("navigation", { name: "Kunskapsbankens kategorier" });
    await categories.getByRole("button", { name: /Bokföring/ }).click();
    await categories.getByRole("button", { name: /Moms & skatt/ }).click();
    await expect(page.getByRole("status")).toContainText("Bokföring / Moms & skatt");
    await page.getByRole("searchbox", { name: "Sök bland artiklarna" }).fill("momsrapport");
    const article = page.getByRole("heading", { name: /Bokföra momsrapport/ });
    await expect(article).toBeVisible();
    await article.getByRole("link").click();
    await expect(page.getByRole("heading", { name: /Bokföra momsrapport/ })).toBeVisible();
    await expect(page.locator(".article-table").first()).toBeVisible();
  });
});

test("mobile navigation opens and navigates", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 760 });
  await page.goto("/");
  await page.getByRole("button", { name: "Öppna meny" }).click();
  await expect(page.getByRole("navigation", { name: "Mobilmeny" })).toBeVisible();
  await page.getByRole("navigation", { name: "Mobilmeny" }).getByRole("link", { name: "Kunskapsbanken" }).click();
  await expect(page.getByRole("heading", { name: "Artiklar för företagets ekonomi" })).toBeVisible();
});

test("language selector switches the whole site and persists the choice", async ({ page, context }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Välj språk" }).click();
  await page
    .getByRole("group", { name: "Språk" })
    .getByRole("button", { name: "English" })
    .click();

  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await expect(
    page.getByRole("heading", { name: "Find an accounting firm that fits your business." }),
  ).toBeVisible();
  await expect(page.getByRole("link", { name: "Get a free quote" }).first()).toBeVisible();

  const languageCookie = (await context.cookies()).find(
    (cookie) => cookie.name === "bokforingsmatchen-language",
  );
  expect(languageCookie?.value).toBe("en");

  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await expect(
    page.getByRole("heading", { name: "Find an accounting firm that fits your business." }),
  ).toBeVisible();

  await page.locator(".site-footer").getByRole("link", { name: "Knowledge bank" }).click();
  await expect(page.getByRole("heading", { name: "Articles about business finances" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Categories" })).toBeVisible();
  await page.getByRole("searchbox", { name: "Search articles" }).fill("VAT report");
  const englishTitle = "Accounting for VAT report, VAT liability and VAT receivable (example accounting)";
  const englishArticle = page.getByRole("heading", { name: englishTitle, exact: true });
  await expect(englishArticle).toBeVisible();
  await englishArticle.getByRole("link").click();
  await expect(page.getByRole("heading", { name: englishTitle, exact: true })).toBeVisible();
  await expect(page.locator(".article-table").first().getByRole("columnheader", { name: "Account" })).toBeVisible();
  await expect(page.locator(".article-content")).toContainText("Classification");

  await page.getByRole("button", { name: "Choose language" }).click();
  await page
    .getByRole("group", { name: "Language" })
    .getByRole("button", { name: "Svenska" })
    .click();
  await expect(page.locator("html")).toHaveAttribute("lang", "sv");
  await expect(page.getByRole("heading", { name: /Bokföra momsrapport/ })).toBeVisible();
  await expect(page.locator(".article-table").first().getByRole("columnheader", { name: "Konto" })).toBeVisible();
});

test("language can change mid-form without losing the current step", async ({ page }) => {
  await page.goto("/fa-offert");
  await page.getByLabel("Löpande bokföring").check();
  await page.getByRole("button", { name: "Nästa steg" }).click();
  await expect(page.getByRole("heading", { name: "Berätta om företaget" })).toBeVisible();

  await page.getByRole("button", { name: "Välj språk" }).click();
  await page.getByRole("button", { name: "English" }).click();

  await expect(page.getByRole("heading", { name: "Tell us about your company" })).toBeVisible();
  await page.getByRole("button", { name: "Back" }).click();
  await expect(page.getByLabel("Ongoing bookkeeping")).toBeChecked();
});

test("header menus close when pressing elsewhere on the page", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/");

  await page.getByRole("button", { name: "Verktyg" }).click();
  await expect(page.locator(".tools-popover")).toBeVisible();
  await page.locator("main h1").click();
  await expect(page.locator(".tools-popover")).toBeHidden();

  await page.getByRole("button", { name: "För byråer" }).click();
  await expect(page.locator(".firm-popover")).toBeVisible();
  await page.locator("main h1").click();
  await expect(page.locator(".firm-popover")).toBeHidden();

  await page.getByRole("button", { name: "Välj språk" }).click();
  await expect(page.getByRole("group", { name: "Språk" })).toBeVisible();
  await page.locator("main h1").click();
  await expect(page.getByRole("group", { name: "Språk" })).toBeHidden();

  await page.setViewportSize({ width: 375, height: 760 });
  await page.getByRole("button", { name: "Öppna meny" }).click();
  await expect(page.getByRole("navigation", { name: "Mobilmeny" })).toBeVisible();
  await page.mouse.click(16, 740);
  await expect(page.getByRole("navigation", { name: "Mobilmeny" })).toBeHidden();
});

test("business tools calculate and switch to English", async ({ page }) => {
  await page.goto("/verktyg/momskalkylator");
  await expect(page.getByRole("heading", { name: "Räkna ut moms" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Så fungerar momsen i ditt företag" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Specialregler du bör känna till" })).toBeVisible();
  await page.locator("#vat-amount").fill("1000");
  await expect(page.locator(".tool-result-card").first()).toContainText("1 250 kr");

  await page.goto("/verktyg/milersattning-kalkylator");
  await page.locator("#mileage-distance").fill("100");
  await expect(page.locator(".tool-summary")).toContainText("2 500 kr");

  await page.goto("/verktyg/utdelning");
  await expect(page.locator(".tool-summary")).toContainText("322 400 kr");
  await expect(page.locator(".tool-summary")).toContainText("257 920 kr");

  await page.getByRole("button", { name: "Välj språk" }).click();
  await page.getByRole("button", { name: "English" }).click();
  await expect(page.getByRole("heading", { name: "Dividend allowance", exact: true })).toBeVisible();
  await expect(page.locator(".tool-summary").getByText("Possible dividends", { exact: true })).toBeVisible();
});
