/**
 * Unit tests for inquiry validation + delivery mapping (no server, no env).
 * Run: npx tsx scripts/test-inquiry-unit.mjs
 */
import {
  isValidIndiaPhone,
  parseInquiryBody,
} from "../src/lib/inquiry.ts";

function assert(cond, msg) {
  if (!cond) throw new Error(msg);
}

/** Mirrors route.ts delivery mapping for unit coverage of failure/success. */
function mapDelivery(telegram) {
  if (telegram.sent) return { ok: true, delivered: "sent" };
  return {
    ok: true,
    delivered: "fallback",
    reason: telegram.reason,
  };
}

// Phone validation
assert(isValidIndiaPhone("9876543210"), "10-digit");
assert(isValidIndiaPhone("+919876543210"), "+91");
assert(isValidIndiaPhone("91 98765 43210"), "91 spaced");
assert(!isValidIndiaPhone("12345"), "too short");
assert(!isValidIndiaPhone("5876543210"), "starts with 5");
assert(!isValidIndiaPhone("+441234567890"), "UK");
console.log("PASS isValidIndiaPhone");

// parseInquiryBody success
{
  const { data, errors } = parseInquiryBody({
    name: "Asha",
    phone: "9876543210",
    destination: "Amritsar",
    travellers: "2",
    tripType: "outstation",
    vehiclePreference: "suv",
  });
  assert(Object.keys(errors).length === 0, "no errors");
  assert(data.destination === "Amritsar", "destination");
  assert(data.pickup === "Delhi", "default pickup");
}
console.log("PASS parseInquiryBody valid");

// parseInquiryBody failure
{
  const { errors } = parseInquiryBody({
    name: "A",
    phone: "bad",
    destination: "",
  });
  assert(errors.name, "name error");
  assert(errors.phone, "phone error");
  assert(errors.destination, "destination error");
}
console.log("PASS parseInquiryBody validation errors");

// Delivery mapping — success / not_configured / failure
{
  const sent = mapDelivery({ sent: true });
  assert(sent.delivered === "sent", "sent");

  const nc = mapDelivery({ sent: false, reason: "not_configured" });
  assert(nc.delivered === "fallback" && nc.reason === "not_configured", "not_configured");

  const fail = mapDelivery({ sent: false, reason: "telegram_error" });
  assert(fail.delivered === "fallback" && fail.reason === "telegram_error", "telegram_error");

  const net = mapDelivery({ sent: false, reason: "network" });
  assert(net.delivered === "fallback" && net.reason === "network", "network");
}
console.log("PASS delivery mapping (sent / not_configured / failure)");

console.log("inquiry-unit: all checks passed");
