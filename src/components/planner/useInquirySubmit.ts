"use client";

import { useCallback, useRef, useState, useSyncExternalStore } from "react";
import {
  interpretInquiryResponse,
  type DeliveryOutcome,
  type InquiryPayload,
} from "@/lib/inquiry";

/** Longer than the server's own channel timeout, so its answer wins. */
const TIMEOUT_MS = 15_000;
/** After this long the customer is told the wait is not their mistake. */
const SLOW_MS = 6_000;
const RECEIPT_KEY = "stt-inquiry-receipt";

export type SubmitState =
  | { status: "idle" }
  | { status: "sending"; signature: string; slow: boolean }
  | (DeliveryOutcome & { signature: string });

/**
 * Identity of what was sent, to notice edits made afterwards. A short digest
 * (FNV-1a), so the stored receipt does not repeat the customer's details.
 */
export function inquirySignature(payload: InquiryPayload): string {
  const text = JSON.stringify({ ...payload, company: undefined });
  let hash = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) {
    hash = Math.imul(hash ^ text.charCodeAt(i), 0x01000193);
  }
  return `${text.length}.${(hash >>> 0).toString(36)}`;
}

/* A confirmed delivery is remembered for the tab, so a reload can't invite a
   second copy. Nothing else about a submission is stored. */
const listeners = new Set<() => void>();
let memoryReceipt: string | null = null;

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function readReceipt(): string | null {
  try {
    return sessionStorage.getItem(RECEIPT_KEY) ?? memoryReceipt;
  } catch {
    return memoryReceipt;
  }
}

function writeReceipt(signature: string | null) {
  memoryReceipt = signature;
  try {
    if (signature) sessionStorage.setItem(RECEIPT_KEY, signature);
    else sessionStorage.removeItem(RECEIPT_KEY);
  } catch {
    /* Blocked storage: the receipt lasts as long as the page. */
  }
  listeners.forEach((l) => l());
}

export function useInquirySubmit() {
  const [current, setCurrent] = useState<SubmitState>({ status: "idle" });
  const receipt = useSyncExternalStore(subscribe, readReceipt, () => null);
  const inFlight = useRef(false);

  const result: SubmitState =
    current.status === "idle" && receipt
      ? { status: "sent", signature: receipt }
      : current;

  const send = useCallback(async (payload: InquiryPayload) => {
    if (inFlight.current) return;
    const signature = inquirySignature(payload);
    if (navigator.onLine === false) {
      setCurrent({ status: "failed", reason: "offline", signature });
      return;
    }

    inFlight.current = true;
    setCurrent({ status: "sending", signature, slow: false });
    const abort = new AbortController();
    const timer = window.setTimeout(() => abort.abort(), TIMEOUT_MS);
    const slowTimer = window.setTimeout(
      () =>
        setCurrent((s) => (s.status === "sending" ? { ...s, slow: true } : s)),
      SLOW_MS,
    );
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
      window.clearTimeout(slowTimer);
      inFlight.current = false;
    }
    if (outcome.status === "sent") writeReceipt(signature);
    setCurrent({ ...outcome, signature });
    return outcome;
  }, []);

  /** Drop the last attempt's message. A confirmed receipt is still true. */
  const reset = useCallback(() => setCurrent({ status: "idle" }), []);

  /** A new trip: nothing about the old one applies. */
  const forget = useCallback(() => {
    writeReceipt(null);
    setCurrent({ status: "idle" });
  }, []);

  return { result, send, reset, forget };
}
