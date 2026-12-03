/**
 * Inquiry API tests against a running Next server.
 * Covers: not_configured (no Telegram env), validation, honeypot.
 * Does NOT set TELEGRAM_* env vars.
 */

const BASE = process.env.TEST_BASE_URL || "http://127.0.0.1:43123";

const sample = {
  name: "Test Traveller",
  phone: "+91 98765 43210",
  email: "test@example.com",
  pickup: "Delhi",
  destination: "Amritsar",
  startDate: "2026-12-01",
  endDate: "2026-12-02",
  travellers: "3",
  tripType: "outstation",
  vehiclePreference: "ertiga",
  message: "Airport pickup preferred",
  company: "",
};

function assert(cond, msg) {
  if (!cond) throw new Error(msg);
}

async function post(body) {
  const res = await fetch(`${BASE}/api/inquiry`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      // Distinct forwarded IP per suite run to avoid shared rate-limit bucket
      "x-forwarded-for": `203.0.113.${Math.floor(Math.random() * 200) + 10}`,
    },
    body: JSON.stringify(body),
  });
  const json = await res.json();
  return { res, json };
}

async function run() {
  for (const [headers, status] of [
    [{ "Content-Type": "text/plain" }, 415],
    [{ "Content-Type": "application/json", "Sec-Fetch-Site": "cross-site" }, 403],
  ]) {
    const res = await fetch(`${BASE}/api/inquiry`, {
      method: "POST",
      headers,
      body: JSON.stringify(sample),
    });
    assert(res.status === status, `expected rejection ${status}, got ${res.status}`);
    assert(res.headers.get("cache-control") === "no-store", "rejection must not be cached");
  }
  console.log("PASS inquiry rejects non-JSON and cross-site browser posts");

  // (1) not_configured — no Telegram env
  {
    const { res, json } = await post(sample);
    assert(res.status === 200, `expected 200, got ${res.status}`);
    assert(json.ok === true, "ok true");
    assert(
      json.delivered === "fallback",
      `expected delivered=fallback, got ${json.delivered}`,
    );
    assert(
      json.reason === "not_configured",
      `expected reason=not_configured, got ${json.reason}`,
    );
    assert(json.mode === "demo", `expected mode=demo, got ${json.mode}`);
    assert(!("inquiry" in json), "response must not echo enquiry details");
    assert(res.headers.get("cache-control") === "no-store", "response must not be cached");
    assert(json.delivered !== "sent", "must not claim sent without channel");
    console.log("PASS not_configured demo mode (no Telegram env)");
  }

  // (2) Validation — empty fields
  {
    const { res, json } = await post({
      name: "",
      phone: "x",
      destination: "",
    });
    assert(res.status === 400, `validation expected 400, got ${res.status}`);
    assert(json.ok === false, "ok false");
    assert(
      json.errors?.name || json.errors?.phone || json.errors?.destination,
      "field errors",
    );
    console.log("PASS validation (empty fields)");
  }

  // (3) Validation — bad India phone
  {
    const { res, json } = await post({ ...sample, phone: "12345" });
    assert(res.status === 400, "bad phone → 400");
    assert(json.ok === false, "ok false");
    assert(json.errors?.phone, "phone error present");
    console.log("PASS validation (India phone)");
  }

  // (4) Valid phones — one request per IP to stay under rate limit
  for (const phone of [
    "9876543210",
    "919876543210",
    "+919876543210",
    "98 7654 3210",
  ]) {
    const { res, json } = await post({ ...sample, phone });
    assert(res.status === 200, `phone ${phone} → ${res.status} ${JSON.stringify(json)}`);
    assert(json.ok === true, `phone ${phone} ok`);
    assert(json.delivered === "fallback", `phone ${phone} fallback`);
  }
  console.log("PASS India phone formats");

  // (5) Travellers over the six-passenger limit
  {
    const { res, json } = await post({ ...sample, travellers: "7" });
    assert(res.status === 400, `travellers>6 expected 400, got ${res.status}`);
    assert(json.ok === false, "ok false");
    assert(json.errors?.travellers, "travellers error present");
    console.log("PASS validation (max 6 travellers)");
  }

  // (6) Honeypot
  {
    const { res, json } = await post({ ...sample, company: "spam-bot" });
    assert(res.ok && json.delivered === "honeypot", "honeypot swallowed");
    console.log("PASS honeypot");
  }

  console.log("inquiry: all checks passed");
}

run().catch((err) => {
  console.error("FAIL", err.message);
  process.exit(1);
});
