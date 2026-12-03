import assert from "node:assert/strict";
import { chromium, devices } from "playwright";

const base = process.env.TEST_BASE_URL || "http://127.0.0.1:43123";
const browser = await chromium.launch();

try {
  for (const width of [320, 390, 768, 1024, 1440]) {
    const page = await browser.newPage({ viewport: { width, height: 650 } });
    try {
      await page.goto(base, { waitUntil: "networkidle" });
      await page.evaluate(() => document.fonts.ready);
      const picks = page.locator("#destinations .c3-pick");
      const count = await picks.count();
      assert.ok(count > 1, "the destination index must contain multiple places");
      for (const index of [...Array(count).keys(), 0]) {
        const pick = picks.nth(index);
        const label = await pick.getAttribute("aria-label");
        await pick.evaluate((button) =>
          button.scrollIntoView({ block: "center", behavior: "instant" }),
        );
        const scrollBefore = await page.evaluate(() => scrollY);

        // Activate without the automation driver's automatic scroll to the button.
        const drift = await pick.evaluate(async (button) => {
          const y = scrollY;
          let maxDrift = 0;
          const record = () => { maxDrift = Math.max(maxDrift, Math.abs(scrollY - y)); };
          window.addEventListener("scroll", record);
          button.click();
          await new Promise((resolve) => setTimeout(resolve, 100));
          window.removeEventListener("scroll", record);
          record();
          return maxDrift;
        });
        assert.equal(await pick.getAttribute("aria-pressed"), "true", label);
        assert.ok(drift <= 1, `${width}px ${label}: scroll drift ${drift}px from ${scrollBefore}px`);
      }

      // Filtering may change the list below the controls, but must not move them.
      const filter = page.locator("#destinations .c3-c").nth(1);
      await filter.evaluate((label) => label.scrollIntoView({ block: "center", behavior: "instant" }));
      const filterY = await page.evaluate(() => scrollY);
      await filter.click();
      assert.ok(await filter.locator("input").isChecked());
      await page.waitForTimeout(500);
      assert.ok(Math.abs(await page.evaluate(() => scrollY) - filterY) <= 1, `${width}px filter moved viewport`);
      console.log(`PASS ${width}px destination selection and collection filtering preserve scroll position`);
    } finally {
      await page.close();
    }
  }

  const phone = await browser.newPage(devices["Pixel 7"]);
  await phone.goto(base, { waitUntil: "networkidle" });
  await phone.locator("#destinations .c3-pick").first().evaluate((button) =>
    button.scrollIntoView({ block: "center", behavior: "instant" }),
  );
  const reviewTrip = phone.getByRole("link", { name: "Review trip", exact: true });
  await reviewTrip.waitFor({ state: "visible" });
  const quickActions = phone.getByRole("region", { name: "Quick actions" });
  assert.equal(await quickActions.isVisible(), false, "only the trip bar is visible");
  const reachable = await reviewTrip.evaluate((link) => {
    const { x, y, width, height } = link.getBoundingClientRect();
    return link.contains(document.elementFromPoint(x + width / 2, y + height / 2));
  });
  assert.ok(reachable, "sitewide quick actions must not obscure Review trip");
  await reviewTrip.tap();
  await phone.waitForFunction(() => {
    const tray = document.getElementById("c2-tray");
    const bounds = tray.getBoundingClientRect();
    return document.activeElement === tray && bounds.top >= 0 && bounds.top < innerHeight;
  });
  await quickActions.waitFor({ state: "visible" });
  console.log("PASS mobile Review trip is tappable and navigates to the focused tray");
} finally {
  await browser.close();
}
