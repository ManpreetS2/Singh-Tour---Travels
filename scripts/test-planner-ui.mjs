/**
 * Playwright: the trip planner as a customer uses it.
 * Delivery outcomes are simulated by intercepting /api/inquiry in the browser,
 * so no Telegram configuration is ever needed (or touched).
 * The demo and honeypot checks do reach the real, unconfigured server.
 */
import assert from "node:assert/strict";
import { chromium } from "playwright";

const BASE = process.env.TEST_BASE_URL || "http://127.0.0.1:43123";
const KEY = "stt-planner-v4";

const iso = (days) => {
  const d = new Date();
  d.setDate(d.getDate() + days);
  const p = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
};

const READY = {
  v: 1,
  placeIds: ["amritsar"],
  pickup: "Tilak Nagar, Delhi",
  name: "Test Traveller",
  phone: "9876543210",
};

const browser = await chromium.launch({ headless: true });
const pageErrors = [];

async function open({ seed, width = 390, height = 844, api } = {}) {
  const context = await browser.newContext({
    viewport: { width, height },
    // Own rate-limit bucket for the calls that reach the real server.
    extraHTTPHeaders: {
      "x-forwarded-for": `198.51.100.${Math.floor(Math.random() * 200) + 10}`,
    },
  });
  if (seed) {
    await context.addInitScript(
      ([k, v]) => {
        if (!sessionStorage.getItem(k)) sessionStorage.setItem(k, v);
      },
      [KEY, JSON.stringify(seed)],
    );
  }
  const page = await context.newPage();
  page.on("pageerror", (e) => pageErrors.push(String(e)));
  const requests = [];
  page.on("request", (r) => {
    if (r.url().endsWith("/api/inquiry")) requests.push(r.postDataJSON());
  });
  if (api) await page.route("**/api/inquiry", api);
  await page.goto(BASE, { waitUntil: "networkidle", timeout: 60000 });
  await page.locator("#plan[data-ready]").waitFor({ state: "attached" });
  await page.locator("#plan").scrollIntoViewIfNeeded();
  return { context, page, requests };
}

const reply =
  (status, body, delay = 0) =>
  async (route) => {
    if (delay) await new Promise((r) => setTimeout(r, delay));
    await route.fulfill({
      status,
      contentType: "application/json",
      body: JSON.stringify(body),
    });
  };

const send = (page) => page.locator("#plan .tp-btn-send").click();
const stopNames = (page) => page.locator("#plan .tp-stop-name").allTextContents();
const stored = (page) =>
  page.evaluate((k) => JSON.parse(sessionStorage.getItem(k)), KEY);
const text = (page, selector) => page.locator(selector).innerText();
const shows = (page, string) =>
  page.locator("#plan").getByText(string).first().waitFor({ timeout: 8000 });

async function test(name, fn) {
  await fn();
  console.log(`PASS ${name}`);
}

try {
  await test("custom destinations: add, alias, reject, reorder, remove", async () => {
    const { context, page, requests } = await open();
    const add = page.locator("#tp-add-stop");
    await add.fill("Mussoorie");
    await add.press("Enter");
    await add.fill("golden temple");
    await add.press("Enter");
    assert.deepEqual(await stopNames(page), ["Mussoorie", "Amritsar"]);
    assert.equal(requests.length, 0, "Enter in the add field must not send");

    await add.fill("x");
    await add.press("Enter");
    assert.ok(await text(page, "#tp-add-err"), "too-short name explained");
    assert.equal(await add.getAttribute("aria-invalid"), "true");
    await add.fill("");

    const earlier = page.locator("#plan").getByRole("button", { name: "Move Amritsar earlier", exact: true });
    await earlier.click();
    assert.deepEqual(await stopNames(page), ["Amritsar", "Mussoorie"]);
    await page.waitForTimeout(100);
    assert.equal(
      await page.evaluate(() => document.activeElement?.getAttribute("aria-label")),
      "Move Amritsar earlier",
      "focus stays on the moved stop",
    );

    await page.reload({ waitUntil: "networkidle" });
    await page.locator("#plan[data-ready]").waitFor({ state: "attached" });
    assert.deepEqual(await stopNames(page), ["Amritsar", "Mussoorie"], "order persists");

    await page.locator("#plan").getByRole("button", { name: "Remove Amritsar", exact: true }).click();
    assert.deepEqual(await stopNames(page), ["Mussoorie"]);
    await context.close();
  });

  await test("photograph picker adds places and returns focus", async () => {
    const { context, page } = await open();
    const browse = page.locator("#plan .tp-browse");
    await browse.click();
    const tile = page.locator("dialog.tp-sheet .tp-tile", { hasText: "Manali" });
    await tile.click();
    assert.equal(await tile.getAttribute("aria-pressed"), "true");
    await page.keyboard.press("Escape");
    await page.waitForTimeout(150);
    assert.deepEqual(await stopNames(page), ["Manali"]);
    assert.ok(
      await browse.evaluate((el) => el === document.activeElement),
      "focus returns to the trigger",
    );
    assert.equal(await page.locator("dialog.tp-sheet img").count(), 0);
    await context.close();
  });

  await test("empty submit lists every problem and links to the field", async () => {
    const { context, page, requests } = await open();
    await page.locator("#tp-pickup").fill("");
    await send(page);
    const summary = page.locator("#plan .tp-todo");
    await page.waitForTimeout(150);
    assert.ok(await summary.evaluate((el) => el === document.activeElement));
    assert.equal(await summary.locator("a").count(), 4);
    await summary.getByRole("link", { name: /mobile number/i }).click();
    assert.equal(await page.evaluate(() => document.activeElement?.id), "tp-phone");
    assert.equal(await page.locator("#tp-phone").getAttribute("aria-invalid"), "true");
    await page.locator("#tp-phone").fill("12345");
    assert.ok(await text(page, "#tp-err-phone"));
    await page.locator("#tp-phone").fill("098765 43210");
    assert.equal(await page.locator("#tp-phone").getAttribute("aria-invalid"), null);
    assert.equal(requests.length, 0);
    await context.close();
  });

  await test("exact dates are validated; one way drops the return date", async () => {
    const { context, page, requests } = await open({
      seed: READY,
      api: reply(200, { ok: true, mode: "live", delivered: "telegram" }),
    });
    await page.locator("#plan label", { hasText: "Exact dates" }).click();
    assert.equal(await page.locator("#tp-start").getAttribute("min"), iso(0));
    await send(page);
    assert.ok(await text(page, "#tp-err-startDate"), "date required");
    await page.locator("#tp-start").fill(iso(-3));
    assert.ok(await text(page, "#tp-err-startDate"), "past date refused");
    await page.locator("#tp-start").fill(iso(20));
    await page.locator("#tp-end").fill(iso(18));
    await send(page);
    assert.ok(await text(page, "#tp-err-endDate"), "return before start refused");
    assert.equal(requests.length, 0);

    await page.locator("#plan label", { hasText: "One-way" }).click();
    assert.equal(await page.locator("#tp-end").count(), 0);
    assert.equal(await page.locator("#plan .tp-node.is-return").count(), 0);
    await send(page);
    await shows(page, "Enquiry sent. We'll call you back");
    assert.equal(requests[0].journeyType, "one-way");
    assert.equal(requests[0].startDate, iso(20));
    assert.equal(requests[0].endDate, "");
    assert.equal(requests[0].duration, "");

    await page.locator("#plan label", { hasText: "Round trip" }).click();
    assert.equal(await page.locator("#plan .tp-node.is-return").count(), 1);
    await context.close();
  });

  await test("travellers, vehicle, month and note reach the payload", async () => {
    const { context, page, requests } = await open({
      seed: READY,
      api: reply(200, { ok: true, mode: "live", delivered: "telegram" }),
    });
    const people = page.locator("#tp-people");
    await people.fill("99");
    await people.blur();
    assert.ok(await text(page, "#tp-err-travellers"));
    await send(page);
    assert.equal(requests.length, 0, "out-of-range count blocks sending");
    await people.fill("39");
    await page.getByRole("button", { name: "More people" }).click();
    await page.getByRole("button", { name: "More people" }).click({ force: true });
    assert.equal(await people.inputValue(), "40");

    await page.locator("#plan .tp-cars label", { hasText: "SUV" }).click();
    await page.locator("#plan .tp-months label").nth(2).click();
    await page.locator("#tp-duration").selectOption("4-6");
    await page.locator("#tp-note").fill("Two senior travellers");
    // Typed but not added: it still has to count.
    await page.locator("#tp-add-stop").fill("Panipat");
    await send(page);
    await shows(page, "Enquiry sent");
    const body = requests[0];
    assert.equal(body.travellers, "40");
    assert.equal(body.vehiclePreference, "suv");
    assert.match(body.startDate, /\d{4} \(flexible dates\)$/);
    assert.equal(body.duration, "4-6");
    assert.equal(body.journeyType, "round-trip");
    assert.equal(body.destination, "Amritsar, Panipat");
    assert.equal(body.message, "Two senior travellers");
    assert.equal(body.company, "");
    await context.close();
  });

  await test("sent: one request, no resend until something changes", async () => {
    const { context, page, requests } = await open({
      seed: READY,
      api: reply(200, { ok: true, mode: "live", delivered: "telegram" }, 500),
    });
    const button = page.locator("#plan .tp-btn-send");
    await button.click();
    assert.equal(await button.innerText(), "Sending…");
    await button.click({ force: true });
    await shows(page, "Enquiry sent. We'll call you back on 9876543210.");
    await button.click({ force: true });
    assert.equal(requests.length, 1);
    await page.locator("#tp-note").fill("One more bag");
    assert.equal(await button.innerText(), "Send updated enquiry");
    await shows(page, "changed the trip since sending");
    await context.close();
  });

  const failures = [
    ["channel failure", reply(200, { ok: true, mode: "live", delivered: "fallback", reason: "send_failed" }), "Couldn't complete online"],
    ["server error", reply(500, { ok: false }), "Couldn't complete online"],
    ["rate limit", reply(429, { ok: false }), "try again in a minute"],
    ["dropped connection", (route) => route.abort("connectionreset"), "couldn't confirm that your enquiry arrived"],
    ["unrecognised reply", reply(200, { ok: true }), "couldn't confirm that your enquiry arrived"],
  ];
  for (const [label, api, copy] of failures) {
    await test(`${label} is never reported as sent or as demo`, async () => {
      const { context, page } = await open({ seed: READY, api });
      await send(page);
      await shows(page, copy);
      const ledger = await text(page, "#plan .tp-send");
      assert.doesNotMatch(ledger, /Enquiry sent|Demo mode/);
      assert.match(ledger, /Try sending again/);
      assert.equal(await page.locator("#plan .tp-alt.is-lead").count(), 1);
      assert.equal(await page.locator("#tp-name").inputValue(), READY.name);
      await context.close();
    });
  }

  await test("server-side field errors land on the field", async () => {
    const { context, page } = await open({
      seed: READY,
      api: reply(400, { ok: false, errors: { phone: "Server refused this number." } }),
    });
    await send(page);
    await shows(page, "Server refused this number.");
    assert.equal(await text(page, "#tp-err-phone"), "Server refused this number.");
    await page.locator("#tp-phone").fill("9123456780");
    assert.equal(await text(page, "#tp-err-phone").catch(() => ""), "");
    await context.close();
  });

  await test("offline sends nothing and says so", async () => {
    const { context, page, requests } = await open({ seed: READY });
    await context.setOffline(true);
    await send(page);
    await shows(page, "You're offline, so nothing was sent.");
    assert.equal(requests.length, 0);
    await context.close();
  });

  await test("unconfigured server is reported as demo, not as sent", async () => {
    const { context, page } = await open({ seed: READY });
    await send(page);
    await shows(page, "Demo mode — not sent to the business.");
    assert.doesNotMatch(await text(page, "#plan .tp-send"), /Enquiry sent/);
    await context.close();
  });

  await test("a filled honeypot never reads as success", async () => {
    const { context, page } = await open({ seed: READY });
    await page.locator('#plan input[name="stt_hp"]').fill("bot", { force: true });
    await send(page);
    await shows(page, "couldn't confirm that your enquiry arrived");
    await context.close();
  });

  await test("Call and SMS fallbacks carry the number and the trip", async () => {
    const { context, page } = await open({ width: 1440, height: 900 });
    assert.ok(
      await page.locator("#plan .tp-alt button", { hasText: "SMS" }).isDisabled(),
    );
    const call = page.locator('#plan .tp-alt a[href^="tel:"]');
    assert.match(await call.getAttribute("href"), /^tel:\+91\d{10}$/);
    await page.locator("#tp-add-stop").fill("Agra");
    await page.locator("#tp-add-stop").press("Enter");
    const sms = await page.locator('#plan .tp-alt a[href^="sms:"]').getAttribute("href");
    const body = decodeURIComponent(sms.split("body=")[1]);
    assert.match(body, /Pickup: Delhi/);
    assert.match(body, /To: Agra/);
    assert.match(body, /Journey: Round trip/);
    assert.equal(await page.locator("#plan .tp-preview pre").textContent(), body);
    await context.close();
  });

  await test("choices from Services and Destinations merge into the form", async () => {
    const { context, page } = await open();
    await page.locator("#tp-pickup").fill("IGI Airport T3");
    await page.locator("#tp-name").fill("Asha");
    await page.locator("#services .sb-seg", { hasText: "Something else" }).click();
    await page.locator("#services .sb-submit").click();
    assert.equal(await page.locator("#tp-kind").inputValue(), "other");
    await page.locator("#destinations").scrollIntoViewIfNeeded();
    await page.locator("#destinations .c3-add").first().click();
    assert.equal((await stopNames(page)).length, 1);
    assert.equal(await page.locator("#tp-pickup").inputValue(), "IGI Airport T3");
    assert.equal(await page.locator("#tp-name").inputValue(), "Asha");
    await context.close();
  });

  await test("a cleared pickup stays cleared; clear trip keeps contact", async () => {
    const { context, page } = await open({ seed: READY });
    await page.locator("#tp-pickup").fill("");
    await page.reload({ waitUntil: "networkidle" });
    await page.locator("#plan[data-ready]").waitFor({ state: "attached" });
    assert.equal(await page.locator("#tp-pickup").inputValue(), "");
    await page.getByRole("button", { name: "Clear trip" }).click();
    await page.getByRole("button", { name: "Keep my trip" }).click();
    assert.equal((await stopNames(page)).length, 1);
    await page.getByRole("button", { name: "Clear trip" }).click();
    await page.getByRole("button", { name: "Yes, clear" }).click();
    const state = await stored(page);
    assert.deepEqual(state.placeIds, []);
    assert.equal(state.name, READY.name);
    assert.equal(state.phone, READY.phone);
    await context.close();
  });

  await test("no horizontal overflow and 16px fields on a 320px phone", async () => {
    const { context, page } = await open({
      width: 320,
      height: 568,
      seed: {
        ...READY,
        pickup: "A".repeat(120),
        customDestination: "B".repeat(40),
        note: "C".repeat(500),
        dateMode: "exact",
        exactDate: iso(5),
        people: 40,
      },
    });
    const result = await page.evaluate(() => ({
      overflow:
        document.documentElement.scrollWidth - document.documentElement.clientWidth,
      smallFields: [
        ...document.querySelectorAll(
          "#plan input:not([type=radio]):not([name=stt_hp]), #plan select, #plan textarea",
        ),
      ].filter((el) => parseFloat(getComputedStyle(el).fontSize) < 16).length,
      wide: [...document.querySelectorAll("#plan *")].filter((el) => {
        const r = el.getBoundingClientRect();
        return r.width > 0 && r.right > innerWidth + 1 && !el.closest(".tp-hp");
      }).length,
    }));
    assert.deepEqual(result, { overflow: 0, smallFields: 0, wide: 0 });
    await context.close();
  });

  await test("before JavaScript, nothing can leak into the URL", async () => {
    const context = await browser.newContext({ javaScriptEnabled: false });
    const page = await context.newPage();
    await page.goto(BASE, { waitUntil: "load", timeout: 60000 });
    assert.ok(await page.locator("#plan .tp-btn-send").isDisabled());
    await page.locator("#tp-name").fill("Asha");
    await page.locator("#tp-name").press("Enter");
    await page.waitForTimeout(500);
    assert.equal(new URL(page.url()).search, "");
    assert.ok(await page.locator('#plan .tp-alt a[href^="tel:"]').isVisible());
    await context.close();
  });

  assert.deepEqual(pageErrors, [], "no uncaught page errors");
  console.log("planner-ui: all checks passed");
} finally {
  await browser.close();
}
