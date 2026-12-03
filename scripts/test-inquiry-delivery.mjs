import assert from "node:assert/strict";
import { NextRequest } from "next/server.js";
import { POST } from "../src/app/api/inquiry/route.ts";

const fetchOriginal = globalThis.fetch;
const sample = { name: "Test Traveller", phone: "9876543210", destination: "Delhi" };
process.env.TELEGRAM_ENABLED = "true";
process.env.TELEGRAM_BOT_TOKEN = "test-token";
process.env.TELEGRAM_CHAT_ID = "test-chat";

async function submit(body = sample) {
  const response = await POST(new NextRequest("http://localhost/api/inquiry", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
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
} finally {
  globalThis.fetch = fetchOriginal;
}
