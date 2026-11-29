/**
 * Playwright: filling planner fields, then adding a destination from the
 * gallery, must NOT wipe previously entered fields (no remount-key reset).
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
  const noteHint = "keep-this-note";

  await page.locator('#plan input[name="name"]').fill(name);
  await page.locator('#plan input[name="phone"]').fill(phone);

  await page.getByRole("button", { name: /Add a note|Edit note/i }).click();
  const noteBox = page.locator("#plan dialog textarea");
  await noteBox.waitFor({ state: "visible", timeout: 10000 });
  await noteBox.fill(noteHint);
  await page.getByRole("button", { name: "Done" }).click();
  await page.waitForTimeout(200);

  assert(
    (await page.locator('#plan input[name="name"]').inputValue()) === name,
    "name before gallery",
  );
  assert(
    (await page.locator('#plan input[name="phone"]').inputValue()) === phone,
    "phone before gallery",
  );

  // Scroll destinations into the middle of the viewport (avoid sticky/footer intercepts)
  await page.evaluate(() => {
    document.getElementById("destinations")?.scrollIntoView({
      block: "center",
      behavior: "instant",
    });
  });
  await page.waitForTimeout(300);

  // Prefer visible mobile snap cards (desktop list is display:none on this viewport)
  const firstCard = page
    .locator("#destinations .snap-x button[aria-haspopup='dialog']")
    .first();
  await firstCard.click();
  const addBtn = page.getByRole("button", { name: "Add to my journey" });
  await addBtn.waitFor({ state: "visible", timeout: 10000 });
  await addBtn.click();
  await page.waitForTimeout(400);

  await page.locator("#plan").scrollIntoViewIfNeeded();
  const nameAfter = await page.locator('#plan input[name="name"]').inputValue();
  const phoneAfter = await page
    .locator('#plan input[name="phone"]')
    .inputValue();
  assert(
    nameAfter === name,
    `name wiped after gallery add (got "${nameAfter}")`,
  );
  assert(
    phoneAfter === phone,
    `phone wiped after gallery add (got "${phoneAfter}")`,
  );

  const chips = page.locator("#plan button[aria-label^='Remove']");
  assert((await chips.count()) >= 1, "expected at least one destination chip");

  const editNote = page.getByRole("button", { name: /Edit note/i });
  assert(await editNote.count(), "note should still be set (Edit note visible)");

  await page.reload({ waitUntil: "networkidle" });
  await page.locator("#plan").scrollIntoViewIfNeeded();
  await page.waitForTimeout(400);
  assert(
    (await page.locator('#plan input[name="name"]').inputValue()) === name,
    "name survives reload via sessionStorage",
  );
  assert(
    (await page.locator('#plan input[name="phone"]').inputValue()) === phone,
    "phone survives reload via sessionStorage",
  );

  await browser.close();
  console.log("PASS planner-persist: gallery add + reload keep fields");
}

run().catch((err) => {
  console.error("FAIL", err.message);
  process.exit(1);
});
