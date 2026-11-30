/**
 * Measure S4 destination image bytes at 1440 and 390.
 * Reports first-view (stage in view) and fully scrolled totals.
 */
import { chromium } from "playwright";

const BASE = process.env.TEST_BASE_URL || "http://127.0.0.1:43123";

async function measure(width, height) {
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({
    viewport: { width, height },
    deviceScaleFactor: width <= 430 ? 2 : 1,
  });
  const page = await context.newPage();
  const destRe = /\/images\/destinations\//;
  const seen = new Map(); // url -> size

  page.on("response", async (res) => {
    try {
      const url = res.url();
      if (!destRe.test(url)) return;
      if (seen.has(url)) return;
      const buf = await res.body().catch(() => null);
      if (buf) seen.set(url, buf.length);
    } catch {
      /* ignore */
    }
  });

  await page.goto(BASE, { waitUntil: "load", timeout: 60000 });
  await page.waitForTimeout(500);

  // Before scroll: should be 0 S4
  const beforeScroll = [...seen.entries()];
  const beforeKB = beforeScroll.reduce((a, [, n]) => a + n, 0) / 1024;

  // Scroll destinations stage into view
  await page.evaluate(() => {
    document.getElementById("destinations")?.scrollIntoView({
      block: "start",
      behavior: "instant",
    });
  });
  await page.waitForTimeout(1200);
  const stageKB = [...seen.values()].reduce((a, n) => a + n, 0) / 1024;
  const stageFiles = [...seen.keys()].map((u) => u.split("/").pop());

  // Scroll through whole section
  await page.evaluate(async () => {
    const sec = document.getElementById("destinations");
    if (!sec) return;
    const end = sec.offsetTop + sec.offsetHeight;
    for (let y = sec.offsetTop; y < end; y += 400) {
      window.scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 120));
    }
    window.scrollTo(0, end);
  });
  await page.waitForTimeout(1500);
  const fullKB = [...seen.values()].reduce((a, n) => a + n, 0) / 1024;
  const fullFiles = [...seen.keys()].map((u) => u.split("/").pop());

  await browser.close();
  return {
    width,
    beforeKB: +beforeKB.toFixed(1),
    stageKB: +stageKB.toFixed(1),
    stageFiles,
    fullKB: +fullKB.toFixed(1),
    fullCount: fullFiles.length,
    fullFiles,
  };
}

const r1440 = await measure(1440, 900);
const r390 = await measure(390, 844);
console.log(JSON.stringify({ r1440, r390 }, null, 2));
