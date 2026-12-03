import { NextRequest, NextResponse } from "next/server";
import { isTelegramDeliveryEnabled } from "@/lib/config";
import {
  formatTelegramHtml,
  parseInquiryBody,
  type InquiryPayload,
} from "@/lib/inquiry";
import { rateLimit } from "@/lib/rate-limit";

type TelegramResult =
  | { sent: true }
  | {
      sent: false;
      reason: "not_configured" | "telegram_error" | "network";
    };

/**
 * Real delivery only when TELEGRAM_ENABLED=true AND credentials are set.
 * Otherwise return not_configured — client must show DEMO / Call+SMS.
 */
async function sendTelegram(data: InquiryPayload): Promise<TelegramResult> {
  if (!isTelegramDeliveryEnabled()) {
    return { sent: false, reason: "not_configured" };
  }

  const token = process.env.TELEGRAM_BOT_TOKEN!.trim();
  const chatId = process.env.TELEGRAM_CHAT_ID!.trim();
  const url = `https://api.telegram.org/bot${token}/sendMessage`;

  try {
    const res = await fetch(url, {
      method: "POST",
      signal: AbortSignal.timeout(8_000),
      redirect: "error",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        chat_id: chatId,
        text: formatTelegramHtml(data),
        parse_mode: "HTML",
        disable_web_page_preview: true,
      }),
    });

    if (!res.ok) {
      console.error("Telegram sendMessage failed", res.status);
      return { sent: false, reason: "telegram_error" };
    }

    const result = await res.json();
    if (result?.ok !== true) {
      console.error("Telegram did not confirm sendMessage");
      return { sent: false, reason: "telegram_error" };
    }

    return { sent: true };
  } catch {
    console.error("Telegram request failed");
    return { sent: false, reason: "network" };
  }
}

function clientKey(req: NextRequest): string {
  const forwarded = req.headers.get("x-forwarded-for");
  const ip = forwarded?.split(",")[0]?.trim() || "unknown";
  return `inquiry:${ip}`;
}

const MAX_BODY_BYTES = 16 * 1024;

async function readInquiryBody(req: NextRequest): Promise<unknown> {
  const reader = req.body?.getReader();
  if (!reader) throw new SyntaxError("Missing request body");

  const decoder = new TextDecoder();
  let bytes = 0;
  let body = "";

  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      bytes += value.byteLength;
      if (bytes > MAX_BODY_BYTES) {
        await reader.cancel();
        throw new RangeError("Inquiry body exceeds limit");
      }
      body += decoder.decode(value, { stream: true });
    }
    return JSON.parse(body + decoder.decode());
  } finally {
    reader.releaseLock();
  }
}

export async function POST(req: NextRequest) {
  if (req.headers.get("sec-fetch-site") === "cross-site") {
    return NextResponse.json(
      { ok: false, error: "Cross-site enquiries are not allowed.", fallback: true },
      { status: 403 },
    );
  }
  const mediaType = req.headers.get("content-type")?.split(";")[0]?.trim().toLowerCase();
  if (mediaType !== "application/json") {
    return NextResponse.json(
      { ok: false, error: "Expected an application/json body.", fallback: true },
      { status: 415 },
    );
  }

  const limited = rateLimit(clientKey(req));
  if (!limited.ok) {
    return NextResponse.json(
      {
        ok: false,
        error: "Too many enquiries. Please wait a minute and try again.",
        fallback: true,
        mode: "demo",
      },
      {
        status: 429,
        headers: { "Retry-After": String(limited.retryAfterSec) },
      },
    );
  }

  let raw: unknown;
  try {
    raw = await readInquiryBody(req);
  } catch (error) {
    const oversized = error instanceof RangeError;
    return NextResponse.json(
      {
        ok: false,
        error: oversized ? "Enquiry is too large." : "Invalid request body.",
        fallback: true,
        mode: "demo",
      },
      { status: oversized ? 413 : 400 },
    );
  }

  const { data, errors } = parseInquiryBody(raw);

  // Honeypot: pretend success so bots get nothing useful
  if (data.company) {
    return NextResponse.json({ ok: true, delivered: "honeypot", mode: "demo" });
  }

  if (Object.keys(errors).length > 0) {
    return NextResponse.json(
      {
        ok: false,
        error: "Please check the form fields.",
        errors,
        fallback: false,
        mode: isTelegramDeliveryEnabled() ? "live" : "demo",
      },
      { status: 400 },
    );
  }

  const telegram = await sendTelegram(data);

  if (telegram.sent) {
    // Telegram confirmed delivery
    return NextResponse.json({ ok: true, delivered: "sent", mode: "live" });
  }

  // Demo / failure — never claim delivery to the business
  return NextResponse.json({
    ok: true,
    delivered: "fallback",
    reason: telegram.reason,
    mode: telegram.reason === "not_configured" ? "demo" : "live",
  });
}
