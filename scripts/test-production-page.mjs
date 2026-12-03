import assert from "node:assert/strict";
import { chromium, devices } from "playwright";

const base = process.env.TEST_BASE_URL || "http://127.0.0.1:43123";
const browser = await chromium.launch();

try {
  for (const [label, options] of [
    ["narrow mobile", {
      ...devices["Pixel 7"],
      viewport: { width: 320, height: 568 },
      screen: { width: 320, height: 568 },
    }],
    ["mobile", devices["Pixel 7"]],
    ["tablet", { ...devices["Pixel 7"], viewport: { width: 820, height: 1180 }, screen: { width: 820, height: 1180 } }],
    ["desktop", { viewport: { width: 1440, height: 900 } }],
  ]) {
    const context = await browser.newContext(options);
    const page = await context.newPage();
    const heroRequests = [];
    page.on("request", (request) => {
      if (new URL(request.url()).pathname.startsWith("/hero/rohtang-")) {
        heroRequests.push(request.url());
      }
    });

    const response = await page.goto(base, { waitUntil: "networkidle" });
    assert.equal(response.status(), 200);
    assert.match(await page.locator('meta[name="robots"]').getAttribute("content"), /\bnoindex\b/);
    assert.doesNotMatch(
      await page.locator('meta[name="description"]').getAttribute("content"),
      /Rated [\d.]+ on Google|\d+ reviews on Google/,
      "unconfirmed Google rating/count must not appear in SEO metadata",
    );
    assert.doesNotMatch(
      await page.locator("#reviews").innerText(),
      /4\.6|30 reviews/,
      "reviews section must not repeat unconfirmed hero score/count",
    );
    const hero = await page.locator(".hero-img").evaluate((image) => ({
      url: image.currentSrc,
      loaded: image.complete && image.naturalWidth > 0,
    }));
    assert.ok(hero.loaded, `${label}: hero failed to load`);
    assert.deepEqual(heroRequests, [hero.url], `${label}: expected one hero request`);
    if (label === "narrow mobile") {
      await page.evaluate(() => document.fonts.ready);
      const lineCounts = await page.locator(".hero-line-inner").evaluateAll((lines) =>
        lines.map((line) => {
          const range = document.createRange();
          range.selectNodeContents(line);
          return range.getClientRects().length;
        }),
      );
      assert.deepEqual(lineCounts, [1, 1], "keep each headline phrase on one line");
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 320);
    }
    console.log(`PASS ${label}: demo noindex, one hero request (${new URL(hero.url).pathname})`);
    await context.close();
  }
} finally {
  await browser.close();
}
