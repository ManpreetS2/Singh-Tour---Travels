/**
 * Playwright: Atlas map must not cover route controls, and headings stay readable
 * without sticky pin / scroll hijacking.
 */
import { chromium } from "playwright";

const BASE = process.env.TEST_BASE_URL || "http://localhost:43123";

function overlaps(a, b) {
  return !(
    a.right <= b.left ||
    a.left >= b.right ||
    a.bottom <= b.top ||
    a.top >= b.bottom
  );
}

async function checkViewport(browser, width, height, label) {
  const context = await browser.newContext({
    viewport: { width, height },
    deviceScaleFactor: 1,
  });
  const page = await context.newPage();
  await page.goto(BASE, { waitUntil: "networkidle", timeout: 60000 });

  await page.locator("#routes").scrollIntoViewIfNeeded();
  await page.waitForTimeout(300);

  const failures = [];
  const heading = page.locator("#routes-heading");
  const mapFrame = page.locator("[data-map-frame]").first();
  const options = page.locator('.atlas-item[role="option"]');
  const count = await options.count();
  if (count < 1) throw new Error(`${label}: no atlas route options found`);

  const headingBox = await heading.boundingBox();
  if (!headingBox) failures.push(`${label}: routes heading missing`);

  if ((await mapFrame.count()) > 0) {
    const mapBox = await mapFrame.boundingBox();
    if (mapBox && headingBox) {
      const a = {
        left: headingBox.x,
        right: headingBox.x + headingBox.width,
        top: headingBox.y,
        bottom: headingBox.y + headingBox.height,
      };
      const b = {
        left: mapBox.x,
        right: mapBox.x + mapBox.width,
        top: mapBox.y,
        bottom: mapBox.y + mapBox.height,
      };
      if (overlaps(a, b)) {
        failures.push(`${label}: routes heading covered by map`);
      }
    }
  }

  // Keyboard selection + click selection
  await options.nth(0).click();
  await page.waitForTimeout(120);
  const firstSelected = await options.nth(0).getAttribute("aria-selected");
  if (firstSelected !== "true") {
    failures.push(`${label}: first route not selected after click`);
  }

  await options.nth(Math.min(2, count - 1)).click();
  await page.waitForTimeout(120);
  const thirdSelected = await options
    .nth(Math.min(2, count - 1))
    .getAttribute("aria-selected");
  if (thirdSelected !== "true") {
    failures.push(`${label}: route selection did not update`);
  }

  // Sticky Call bar must not cover the active option label on phones
  if (height >= width) {
    const active = page.locator('.atlas-item[aria-selected="true"]');
    const textBox = await active.boundingBox();
    const bar = page.locator('[aria-label="Quick actions"]');
    if (textBox && (await bar.count()) > 0 && (await bar.isVisible())) {
      const barBox = await bar.boundingBox();
      if (barBox) {
        const a = {
          left: textBox.x,
          right: textBox.x + textBox.width,
          top: textBox.y,
          bottom: textBox.y + textBox.height,
        };
        const b = {
          left: barBox.x,
          right: barBox.x + barBox.width,
          top: barBox.y,
          bottom: barBox.y + barBox.height,
        };
        if (overlaps(a, b)) {
          failures.push(`${label}: active route covered by sticky Call bar`);
        }
      }
    }
  }

  // No GSAP ScrollTrigger / pin remnants expected
  const stickyMaps = await page.evaluate(() => {
    const el = document.querySelector("[data-map-frame]");
    if (!el) return "missing";
    return getComputedStyle(el).position;
  });
  if (stickyMaps === "sticky" || stickyMaps === "fixed") {
    failures.push(
      `${label}: atlas map should stay in normal flow (found position=${stickyMaps})`,
    );
  }

  await context.close();

  if (failures.length) {
    console.error(`FAIL ${label}`);
    failures.forEach((f) => console.error(" -", f));
    return false;
  }
  console.log(`PASS ${label}: ${count} routes, selection OK, no sticky map`);
  return true;
}

async function run() {
  const browser = await chromium.launch({ headless: true });
  const portrait = await checkViewport(browser, 390, 844, "390x844-portrait");
  const landscape = await checkViewport(browser, 844, 390, "844x390-landscape");
  await browser.close();
  if (!portrait || !landscape) process.exit(1);
  console.log("map-coverage: all checks passed");
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
