/**
 * Playwright: suggested journeys section remains usable without sticky atlas.
 */
import { chromium } from "playwright";

const BASE = process.env.TEST_BASE_URL || "http://localhost:43123";

async function checkViewport(browser, width, height, label) {
  const context = await browser.newContext({
    viewport: { width, height },
    deviceScaleFactor: 1,
  });
  const page = await context.newPage();
  await page.goto(BASE, { waitUntil: "networkidle", timeout: 60000 });

  await page.locator("#routes").scrollIntoViewIfNeeded();
  await page.waitForTimeout(200);

  const failures = [];
  const heading = page.locator("#routes-heading");
  if (!(await heading.count())) {
    failures.push(`${label}: journeys heading missing`);
  }

  const items = page.locator(".journeys-item");
  const count = await items.count();
  if (count < 3) failures.push(`${label}: expected several journey ideas, got ${count}`);

  // Atlas SVG must be gone
  if ((await page.locator("[data-map-frame]").count()) > 0) {
    failures.push(`${label}: abstract atlas map frame still present`);
  }
  if ((await page.locator(".atlas-svg, .atlas-item").count()) > 0) {
    failures.push(`${label}: atlas controls still present`);
  }

  // Add to trip works
  const addBtn = page.locator(".journeys-add").first();
  await addBtn.click();
  await page.waitForTimeout(150);
  const status = await page.locator(".journeys-status").textContent();
  if (!status || !/Added|already/i.test(status)) {
    failures.push(`${label}: journey add status missing`);
  }

  // Confirm document can scroll (overflow not locked)
  const scrollable = await page.evaluate(() => {
    const root = document.documentElement;
    return root.scrollHeight > root.clientHeight + 40;
  });
  if (!scrollable) failures.push(`${label}: page is not scrollable`);

  await context.close();
  if (failures.length) {
    throw new Error(failures.join("\n"));
  }
  console.log(`PASS ${label}: ${count} journeys, add OK, no atlas`);
}

const browser = await chromium.launch({ headless: true });
try {
  await checkViewport(browser, 390, 844, "390x844-portrait");
  await checkViewport(browser, 844, 390, "844x390-landscape");
  console.log("map-coverage: all checks passed");
} finally {
  await browser.close();
}
