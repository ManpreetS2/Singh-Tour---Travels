/**
 * Playwright: the trip planner as a customer uses it.
 * Delivery outcomes are simulated by intercepting /api/inquiry in the browser,
 * so no Telegram configuration is ever needed (or touched).
 * The demo and honeypot checks do reach the real, unconfigured server.
 */
import assert from "node:assert/strict";
import { chromium, firefox, webkit } from "playwright";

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

const engines = { chromium, firefox, webkit };
const browserName = process.env.TEST_BROWSER || "chromium";
assert.ok(Object.hasOwn(engines, browserName), `Unsupported browser: ${browserName}`);
const engine = engines[browserName];
const browser = await engine.launch({ headless: true });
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

  await test("travellers, vehicle fact, month and note reach the payload", async () => {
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
    await people.fill("5");
    await page.getByRole("button", { name: "More people" }).click();
    assert.equal(await people.inputValue(), "6");
    await page.getByRole("button", { name: "More people" }).click({ force: true });
    assert.equal(await people.inputValue(), "6", "cannot exceed enquiry max");

    assert.match(await text(page, "#plan .tp-vehicle-fact"), /Suzuki Ertiga/);
    assert.match(await text(page, "#plan .tp-vehicle-fact"), /up to 6/);
    await page.locator("#plan .tp-months label").nth(2).click();
    await page.locator("#tp-duration").selectOption("4-6");
    await page.locator("#tp-note").fill("Two senior travellers");
    // Typed but not added: it still has to count.
    await page.locator("#tp-add-stop").fill("Panipat");
    await send(page);
    await shows(page, "Enquiry sent");
    const body = requests[0];
    assert.equal(body.travellers, "6");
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

  await test("WhatsApp and Call carry the number and the trip draft", async () => {
    const { context, page } = await open({ width: 1440, height: 900 });
    assert.ok(
      await page.locator("#plan .tp-alt button", { hasText: "SMS" }).isDisabled(),
    );
    const call = page.locator('#plan .tp-alt a[href^="tel:"]');
    assert.match(await call.getAttribute("href"), /^tel:\+919818749172$/);
    await page.locator("#tp-add-stop").fill("Agra");
    await page.locator("#tp-add-stop").press("Enter");
    const wa = await page
      .locator('#plan .tp-alt a[href*="wa.me"]')
      .getAttribute("href");
    assert.match(wa, /^https:\/\/wa\.me\/919818749172\?text=/);
    const body = decodeURIComponent(wa.split("text=")[1]);
    assert.match(body, /Pickup: Delhi/);
    assert.match(body, /To: Agra/);
    assert.match(body, /Journey: Round trip/);
    assert.match(body, /Suzuki Ertiga/);
    assert.equal(await page.locator("#plan .tp-preview pre").textContent(), body);
    const sms = await page.locator('#plan .tp-alt a[href^="sms:"]').getAttribute("href");
    assert.equal(decodeURIComponent(sms.split("body=")[1]), body);
    await shows(page, "Opens WhatsApp with a draft for you to review");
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
        people: 6,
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

  const sentReply = { ok: true, mode: "live", delivered: "sent" };
  const smsBody = async (page) =>
    decodeURIComponent(
      (await page.locator('#plan .tp-alt a[href^="sms:"]').getAttribute("href")).split("body=")[1],
    );
  const focused = (page) => page.evaluate(() => document.activeElement?.id);

  await test("Enter and the keyboard's next key never send early", async () => {
    const { context, page, requests } = await open({
      seed: { ...READY, email: "a@example.com" },
      api: reply(200, sentReply),
    });
    for (const [from, to] of [["tp-pickup", "tp-add-stop"], ["tp-name", "tp-phone"], ["tp-phone", "tp-email"]]) {
      await page.locator(`#${from}`).focus();
      await page.keyboard.press("Enter");
      assert.equal(await focused(page), to, `${from} → ${to}`);
    }
    await page.locator("#tp-people").focus();
    await page.keyboard.press("Enter");
    await page.locator('#plan input[name="journey"]').first().focus();
    await page.keyboard.press("Enter");
    await page.waitForTimeout(300);
    assert.equal(requests.length, 0);
    await page.locator("#tp-email").focus();
    await page.keyboard.press("Enter");
    await shows(page, "Enquiry sent");
    assert.equal(requests.length, 1);
    await context.close();
  });

  await test("a confirmed send survives reload; another trip starts clean", async () => {
    const { context, page, requests } = await open({ seed: READY, api: reply(200, sentReply) });
    await send(page);
    await shows(page, "Enquiry sent. We'll call you back");
    const receipt = await page.evaluate(() => sessionStorage.getItem("stt-inquiry-receipt"));
    assert.ok(receipt && !receipt.includes(READY.phone), "receipt holds no details");
    await page.reload({ waitUntil: "networkidle" });
    await page.locator("#plan[data-ready]").waitFor({ state: "attached" });
    await shows(page, "Enquiry sent. We'll call you back");
    await page.locator("#plan .tp-btn-send").click({ force: true });
    await page.waitForTimeout(200);
    assert.equal(requests.length, 1, "no second copy after reload");
    await page.locator("#tp-note").fill("Changed");
    assert.equal(await page.locator("#plan .tp-btn-send").innerText(), "Send updated enquiry");
    await page.locator("#tp-note").fill("");
    await page.locator("#plan .tp-again").click();
    assert.equal(await focused(page), "tp-ch-1");
    assert.deepEqual(await stopNames(page), []);
    assert.equal(await page.locator("#tp-name").inputValue(), READY.name);
    assert.equal(await page.locator("#plan .tp-btn-send").innerText(), "Send enquiry");
    await context.close();
  });

  await test("a slow send says so, and the trip can't be cleared under it", async () => {
    const { context, page } = await open({ seed: READY, api: reply(200, sentReply, 7500) });
    await send(page);
    await shows(page, "Still sending.");
    assert.equal(await page.getByRole("button", { name: "Clear trip" }).count(), 0);
    await shows(page, "Enquiry sent");
    await context.close();
  });

  await test("no reply at all times out as unconfirmed, then retry works", async () => {
    let calls = 0;
    const { context, page } = await open({
      seed: READY,
      api: async (route) => {
        if (++calls === 1) return; // never answered
        await reply(200, sentReply)(route);
      },
    });
    await page.clock.install();
    await send(page);
    await page.clock.fastForward(16_000);
    await shows(page, "couldn't confirm that your enquiry arrived");
    await send(page);
    await shows(page, "Enquiry sent");
    assert.equal(calls, 2);
    await context.close();
  });

  await test("stale and impossible dates are flagged without a send", async () => {
    const { context, page } = await open({
      seed: { ...READY, dateMode: "exact", exactDate: "2020-01-05" },
    });
    assert.match(await text(page, "#tp-err-startDate"), /passed/);
    await page.locator("#tp-start").fill(iso(10));
    assert.equal(await text(page, "#tp-err-startDate").catch(() => ""), "");
    await page.locator("#tp-end").fill(iso(12));
    await page.locator("#tp-start").fill(iso(15));
    assert.match(await text(page, "#tp-err-endDate"), /before the start/);
    await context.close();
  });

  await test("a large group is pointed to Call or SMS with the real number", async () => {
    const { context, page } = await open({ seed: READY });
    await page.locator("#tp-people").fill("45");
    assert.match(await text(page, "#tp-err-travellers"), /message or call/);
    assert.match(await smsBody(page), /Travellers: 45/);
    assert.match(await text(page, "#plan .tp-facts"), /45 people/);
    await context.close();
  });

  await test("the SMS summary leaves out number and email and invents no pickup", async () => {
    const { context, page } = await open({ seed: { ...READY, email: "a@example.com" } });
    let body = await smsBody(page);
    assert.match(body, /Name: Test Traveller/);
    assert.doesNotMatch(body, /9876543210|a@example\.com/);
    await page.locator("#tp-pickup").fill("");
    body = await smsBody(page);
    assert.match(body, /Pickup: to be confirmed/);
    await context.close();
  });

  await test("steps: next shows what is missing, review and edit jump back", async () => {
    const { context, page } = await open({ seed: { v: 1, placeIds: [] } });
    const step = (n) => page.locator("#plan .tp-progress li").nth(n - 1).locator("a");
    assert.match(await step(1).innerText(), /Route/);
    assert.equal(await step(1).evaluate((a) => a.classList.contains("is-needed")), true);
    await page.locator("#tp-step-1 .tp-next").click();
    assert.equal(await focused(page), "tp-add-stop");
    assert.ok(await text(page, "#tp-add-err"));
    await page.locator("#tp-add-stop").fill("Agra");
    await page.locator("#tp-step-1 .tp-next").click();
    assert.equal(await focused(page), "tp-ch-2", "typed place counts, then moves on");
    assert.equal(await step(1).evaluate((a) => a.classList.contains("is-needed")), false);
    await page.waitForTimeout(900);
    assert.equal(await step(2).getAttribute("aria-current"), "step");
    await step(4).click();
    assert.equal(await focused(page), "tp-ch-4");
    await page.locator("#plan .tp-progress-review a").click();
    assert.equal(await focused(page), "tp-ledger-title");
    await page.getByRole("button", { name: "Edit travellers" }).click();
    assert.equal(await focused(page), "tp-people");
    await page.getByRole("button", { name: "Edit contact" }).click();
    assert.equal(await focused(page), "tp-name");
    assert.deepEqual(await stopNames(page), ["Agra"], "nothing lost on the way");
    assert.equal(new URL(page.url()).hash, "");
    await context.close();
  });

  await test("clearing can also forget contact details", async () => {
    const { context, page } = await open({ seed: READY });
    await page.getByRole("button", { name: "Clear trip" }).click();
    await page.getByRole("button", { name: "Clear my details too" }).click();
    const state = await stored(page);
    assert.deepEqual([state.name, state.phone, state.placeIds], ["", "", []]);
    await context.close();
  });

  for (const [width, height] of [[390, 844], [1440, 900]]) {
    await test(`journey ${width}px: services → destinations → journeys → planner → outcome → fallback`, async () => {
      const { context, page, requests } = await open({
        width,
        height,
        api: reply(200, { ok: true, mode: "live", delivered: "fallback", reason: "network" }),
      });
      await page.locator("#services .sb-submit").click();
      await page.waitForTimeout(800);
      await page.locator("#destinations .c3-add").first().click();
      const custom = page.locator("#destinations .custom4 input");
      await custom.fill("Mussoorie");
      await custom.press("Enter");
      const before = await stopNames(page);
      assert.equal(before.length, 2);
      await page.locator("#routes").scrollIntoViewIfNeeded();
      // Punjab suggested journey adds Amritsar
      await page.locator(".journeys-item").nth(1).locator(".journeys-add").click();
      const after = await stopNames(page);
      assert.deepEqual(after.slice(0, 2), before, "a journey only adds");
      assert.ok(after.includes("Amritsar"));
      await page.locator("#plan").scrollIntoViewIfNeeded();
      await page.waitForTimeout(100);

      await page.locator("#plan").getByRole("button", { name: "Move Amritsar earlier", exact: true }).click();
      const ordered = await stopNames(page);
      const tray = await page.locator("#destinations .trip-list li > span:first-child").allTextContents();
      assert.deepEqual(
        tray.filter((n) => n !== "Mussoorie"),
        ordered.filter((n) => n !== "Mussoorie"),
        "tray agrees on listed places",
      );
      await page.locator("#tp-name").fill("Asha");
      await page.locator("#tp-phone").fill("9876543210");
      await send(page);
      await shows(page, "Couldn't complete online");
      assert.equal(requests[0].destination, ordered.join(", "));
      assert.ok((await smsBody(page)).includes(`To: ${ordered.join(", ")}`));
      await page.reload({ waitUntil: "networkidle" });
      await page.locator("#plan[data-ready]").waitFor({ state: "attached" });
      assert.deepEqual(await stopNames(page), ordered);
      await context.close();
    });
  }

  await test("every listed place plus three long typed ones can be chosen", async () => {
    const { context, page } = await open();
    for (const c of ["a", "b", "c"]) {
      await page.locator("#tp-add-stop").fill(`${c.toUpperCase()}${c.repeat(39)}`);
      await page.locator("#tp-add-stop").press("Enter");
    }
    await page.locator("#plan .tp-browse").click();
    const tiles = page.locator("dialog.tp-sheet .tp-tile");
    const count = await tiles.count();
    for (let i = 0; i < count; i++) await tiles.nth(i).click();
    await page.keyboard.press("Escape");
    assert.equal((await stopNames(page)).length, count + 3);
    await context.close();
  });

  await test("200% text on a 320px phone does not widen the page", async () => {
    const { context, page } = await open({ width: 320, height: 640, seed: READY });
    const overflow = () =>
      page.evaluate(() =>
        [...document.querySelectorAll("#plan *")].filter((el) => {
          const r = el.getBoundingClientRect();
          return r.width > 0 && !el.closest(".tp-hp, dialog") && (r.right > innerWidth + 1 || r.left < -1);
        }).map((el) => `${el.tagName}.${el.getAttribute("class")}`),
      );
    await page.addStyleTag({ content: "html{font-size:200%}" });
    await page.waitForTimeout(200);
    assert.deepEqual(await overflow(), []);
    await context.close();
  });

  await test("reduced motion: no movement in the planner", async () => {
    const context = await browser.newContext({ reducedMotion: "reduce", viewport: { width: 390, height: 844 } });
    const page = await context.newPage();
    await page.goto(BASE, { waitUntil: "networkidle", timeout: 60000 });
    await page.locator("#plan[data-ready]").waitFor({ state: "attached" });
    await page.locator("#tp-add-stop").fill("Agra");
    await page.locator("#tp-add-stop").press("Enter");
    // The site's reduced-motion rule leaves near-zero durations; nothing visible moves.
    const longest = await page.evaluate(() =>
      Math.max(
        ...[...document.querySelectorAll("#plan *")].flatMap((el) =>
          [null, "::after"].flatMap((pseudo) => {
            const s = getComputedStyle(el, pseudo);
            const moves = s.transitionProperty.split(", ").some((p) => /transform|translate|all/.test(p));
            return moves ? s.transitionDuration.split(", ").map(parseFloat) : [0];
          }),
        ),
      ),
    );
    assert.ok(longest <= 0.01, `longest movement ${longest}s`);
    await context.close();
  });

  assert.deepEqual(pageErrors, [], "no uncaught page errors");
  console.log("planner-ui: all checks passed");
} finally {
  await browser.close();
}
