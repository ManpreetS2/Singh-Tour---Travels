import assert from "node:assert/strict";
import { NextRequest } from "next/server.js";
import { POST } from "../src/app/api/inquiry/route.ts";

const fetchOriginal = globalThis.fetch;
const sample = { name: "Test Traveller", phone: "9876543210", destination: "Delhi" };
process.env.TELEGRAM_ENABLED = "true";
process.env.TELEGRAM_BOT_TOKEN = "test-token";
process.env.TELEGRAM_CHAT_ID = "test-chat";
let caller = "203.0.113.1";

async function submit(body = sample) {
  const response = await POST(new NextRequest("http://localhost/api/inquiry", {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-forwarded-for": caller },
    body: JSON.stringify(body),
  }));
  return { status: response.status, json: await response.json() };
}

try {
  let calls = 0;
  globalThis.fetch = async () => {
    calls++;
    return Response.json({ ok: true });
  };
  assert.deepEqual(await submit(), {
    status: 200,
    json: { ok: true, delivered: "sent", mode: "live" },
  });
  assert.equal((await submit({ ...sample, message: "x".repeat(17_000) })).status, 413);
  assert.equal(calls, 1);

  globalThis.fetch = async () => Response.json({ ok: false });
  assert.deepEqual((await submit()).json, {
    ok: true, delivered: "fallback", reason: "telegram_error", mode: "live",
  });

  globalThis.fetch = async () => { throw new Error("Mock network failure"); };
  assert.deepEqual((await submit()).json, {
    ok: true, delivered: "fallback", reason: "network", mode: "live",
  });
  console.log("PASS mocked Telegram confirmation, fallback and request size limit");

  // A channel that never answers is abandoned by the server, as a live failure.
  // A different caller, so earlier cases don't count against this one.
  caller = "203.0.113.2";
  globalThis.fetch = (_url, { signal }) =>
    new Promise((_, reject) => signal.addEventListener("abort", () => reject(signal.reason)));
  // AbortSignal.timeout alone would not keep Node running.
  const keepAlive = setTimeout(() => {}, 20_000);
  assert.deepEqual((await submit()).json, {
    ok: true, delivered: "fallback", reason: "network", mode: "live",
  });
  clearTimeout(keepAlive);

  // Spam and floods never reach the channel.
  caller = "203.0.113.3";
  calls = 0;
  globalThis.fetch = async () => {
    calls++;
    return Response.json({ ok: true });
  };
  assert.equal((await submit({ ...sample, company: "bot" })).json.delivered, "honeypot");
  assert.equal(calls, 0);
  const statuses = [];
  for (let i = 0; i < 6; i++) statuses.push((await submit()).status);
  assert.deepEqual(statuses, [200, 200, 200, 200, 429, 429]);
  assert.equal(calls, 4);
  console.log("PASS channel timeout, honeypot and repeat-send limit");

  caller = "203.0.113.4";
  process.env.VERCEL_ENV = "preview";
  assert.deepEqual((await submit()).json, {
    ok: true, delivered: "fallback", reason: "not_configured", mode: "demo",
  });
  assert.equal(calls, 4);
  console.log("PASS preview never forwards enquiries with live credentials present");
} finally {
  globalThis.fetch = fetchOriginal;
}
