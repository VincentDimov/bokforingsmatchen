// Captures marketplace screenshots in Swedish and English on desktop and mobile
// and reports horizontal overflow. Usage: start `npm run dev`, then run
// `node scripts/capture-marketplace-screenshots.mjs [baseUrl]`.
import { mkdirSync } from "node:fs";
import { chromium, devices } from "@playwright/test";

const baseUrl = process.argv[2] ?? "http://127.0.0.1:3000";
const outDir = "visuals/marketplace";
mkdirSync(outDir, { recursive: true });

const pages = [
  { name: "home", path: "/" },
  { name: "category-city", path: "/uppdrag/bokforing/stockholm" },
  { name: "quote-flow", path: "/fa-offert?tjanst=bookkeeping&ort=stockholm" },
  { name: "buyer-compare", path: "EXAMPLE" },
  { name: "login", path: "/logga-in" },
  { name: "firm-board", path: "/byra/uppdrag", agency: true },
  { name: "firm-job", path: "/byra/uppdrag/seed-lon-gbg", agency: true },
  { name: "for-firms", path: "/for-byraer" },
  { name: "profile-reviews", path: "/foretag/rakna-ratt-studio#omdomen" },
];

const viewports = [
  { name: "desktop", options: { viewport: { width: 1440, height: 900 } } },
  { name: "mobile", options: { ...devices["iPhone 13"], viewport: { width: 375, height: 812 } } },
];

const browser = await chromium.launch();
const problems = [];

for (const locale of ["sv", "en"]) {
  for (const viewport of viewports) {
    const context = await browser.newContext({ ...viewport.options, baseURL: baseUrl });
    await context.addCookies([{ name: "bokforingsmatchen-language", value: locale, url: baseUrl }]);
    const page = await context.newPage();

    // Prepare local data: an example job for the buyer view.
    await page.goto("/mina-uppdrag");
    await page.getByTestId("buyer-empty").waitFor();
    await page.locator("[data-testid='buyer-empty'] button").first().click();
    await page.waitForURL(/\/mina-uppdrag\/example-/);
    const exampleUrl = page.url();

    for (const target of pages) {
      if (target.agency) {
        await page.evaluate(() => window.localStorage.setItem("bokforingsmatchen-session", JSON.stringify({ role: "agency", agencyId: "agency-001" })));
      }
      await page.goto(target.path === "EXAMPLE" ? exampleUrl : target.path);
      await page.waitForLoadState("networkidle");
      await page.waitForTimeout(400);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      if (overflow > 1) problems.push(`${locale}/${viewport.name}/${target.name}: horizontal overflow ${overflow}px`);
      const h1Count = await page.locator("h1").count();
      if (h1Count !== 1) problems.push(`${locale}/${viewport.name}/${target.name}: ${h1Count} h1 elements`);
      const unlabelled = await page.evaluate(() => Array.from(document.querySelectorAll("input:not([type=hidden]), select, textarea"))
        .filter((element) => !(element.labels && element.labels.length) && !element.getAttribute("aria-label") && !element.getAttribute("aria-labelledby"))
        .map((element) => element.id || element.getAttribute("name") || element.tagName));
      if (unlabelled.length) problems.push(`${locale}/${viewport.name}/${target.name}: unlabelled fields ${unlabelled.join(", ")}`);
      await page.screenshot({ path: `${outDir}/${target.name}-${viewport.name}-${locale}.png`, fullPage: viewport.name === "desktop" ? false : false });
      if (target.agency) {
        await page.evaluate(() => window.localStorage.setItem("bokforingsmatchen-session", JSON.stringify({ role: "buyer" })));
      }
    }
    await context.close();
  }
}

await browser.close();
console.log(problems.length ? problems.join("\n") : "No overflow, heading or label problems found.");
