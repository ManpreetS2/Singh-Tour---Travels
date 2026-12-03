/**
 * Playwright: filling planner fields, then adding a destination from S4,
 * must NOT wipe previously entered fields (no remount-key reset).
 */
import { chromium } from "playwright";

const BASE = process.env.TEST_BASE_URL || "http://127.0.0.1:43123";

function assert(cond, msg) {
  if (!cond) throw new Error(msg);
}

async function run() {
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
  });
  const page = await context.newPage();
  await page.goto(BASE, { waitUntil: "networkidle", timeout: 60000 });

  await page.locator("#plan").scrollIntoViewIfNeeded();
  await page.waitForTimeout(200);

  const name = "Persist Test";
  const phone = "9876543210";

  await page.locator('#plan input[name="name"]').fill(name);
  await page.locator('#plan input[name="phone"]').fill(phone);
  await page.waitForTimeout(200);

  assert(
    (await page.locator('#plan input[name="name"]').inputValue()) === name,
    "name before destinations",
  );
  assert(
    (await page.locator('#plan input[name="phone"]').inputValue()) === phone,
    "phone before destinations",
  );

  await page.evaluate(() => {
    document.getElementById("destinations")?.scrollIntoView({
      block: "center",
      behavior: "instant",
    });
  });
  await page.waitForTimeout(600);

  const addBtn = page.locator("#destinations .c3-add").first();
  await addBtn.waitFor({ state: "visible", timeout: 15000 });
  await addBtn.click();
  await page.waitForTimeout(400);

  await page.locator("#plan").scrollIntoViewIfNeeded();
  const nameAfter = await page.locator('#plan input[name="name"]').inputValue();
  const phoneAfter = await page
    .locator('#plan input[name="phone"]')
    .inputValue();
  assert(
    nameAfter === name,
    `name wiped after destinations add (got "${nameAfter}")`,
  );
  assert(
    phoneAfter === phone,
    `phone wiped after destinations add (got "${phoneAfter}")`,
  );

  const chips = page.locator("#plan button[aria-label^='Remove']");
  assert((await chips.count()) >= 1, "expected at least one destination chip");

  await page.reload({ waitUntil: "networkidle" });
  await page.waitForFunction(
    ({ name, phone }) =>
      document.querySelector('#plan input[name="name"]')?.value === name &&
      document.querySelector('#plan input[name="phone"]')?.value === phone,
    { name, phone },
  );
  assert((await chips.count()) >= 1, "destination chip must survive reload");

  await browser.close();
  console.log("PASS planner-persist: destinations add + reload keep fields");
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
