"use client";

import { useCallback, useRef, useState } from "react";
import {
  interpretInquiryResponse,
  type DeliveryOutcome,
  type InquiryPayload,
} from "@/lib/inquiry";

/** Longer than the server's own channel timeout, so its answer wins. */
const TIMEOUT_MS = 15_000;

export type SubmitState =
  | { status: "idle" }
  | { status: "sending"; signature: string }
  | (DeliveryOutcome & { signature: string });

/** Identity of what was sent, to notice edits made afterwards. */
export function inquirySignature(payload: InquiryPayload): string {
  return JSON.stringify({ ...payload, company: undefined });
}

export function useInquirySubmit() {
  const [result, setResult] = useState<SubmitState>({ status: "idle" });
  const inFlight = useRef(false);

  const send = useCallback(async (payload: InquiryPayload) => {
    if (inFlight.current) return;
    const signature = inquirySignature(payload);
    if (navigator.onLine === false) {
      setResult({ status: "failed", reason: "offline", signature });
      return;
    }

    inFlight.current = true;
    setResult({ status: "sending", signature });
    const abort = new AbortController();
    const timer = window.setTimeout(() => abort.abort(), TIMEOUT_MS);
    let outcome: DeliveryOutcome;
    try {
      const res = await fetch("/api/inquiry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
        signal: abort.signal,
      });
      outcome = interpretInquiryResponse(
        res.status,
        await res.json().catch(() => null),
      );
    } catch {
      // Timeout or dropped connection: it may or may not have arrived.
      outcome = { status: "failed", reason: "unconfirmed" };
    } finally {
      window.clearTimeout(timer);
      inFlight.current = false;
    }
    setResult({ ...outcome, signature });
    return outcome;
  }, []);

  const reset = useCallback(() => setResult({ status: "idle" }), []);

  return { result, send, reset };
}
