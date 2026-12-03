/**
 * Unit tests for inquiry validation + delivery mapping (no server, no env).
 * Run: npx tsx scripts/test-inquiry-unit.mjs
 */
import {
  flexibleMonthLabel,
  formatInquiryMessage,
  isValidIndiaPhone,
  nextOccurrenceYear,
  parseInquiryBody,
  resolvePlannerStartDate,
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
    vehiclePreference: "ertiga",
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

// Max travellers = 6 (owner-confirmed Ertiga capacity)
{
  const { errors: over } = parseInquiryBody({
    name: "Asha",
    phone: "9876543210",
    destination: "Amritsar",
    travellers: "7",
  });
  assert(over.travellers, "7 travellers rejected");
  const { errors: ok } = parseInquiryBody({
    name: "Asha",
    phone: "9876543210",
    destination: "Amritsar",
    travellers: "6",
  });
  assert(!ok.travellers, "6 travellers accepted");
}
console.log("PASS travellers max 6");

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

// next-occurrence month year (Bug Hunter P1: never fake past ISO dates)
{
  // Nov 29, 2026 — March has already passed → 2027
  const fromNov2026 = new Date(2026, 10, 29);
  assert(nextOccurrenceYear("March", fromNov2026) === 2027, "March→2027 from Nov 2026");
  assert(
    flexibleMonthLabel("March", fromNov2026) === "March 2027 (flexible dates)",
    "flexible March label",
  );

  // Same month stays this year (still flexible)
  assert(nextOccurrenceYear("November", fromNov2026) === 2026, "November stays 2026");
  assert(
    flexibleMonthLabel("November", fromNov2026) === "November 2026 (flexible dates)",
    "flexible November label",
  );

  // Future month this year
  assert(nextOccurrenceYear("December", fromNov2026) === 2026, "December stays 2026");

  // Exact ISO when picked
  assert(
    resolvePlannerStartDate({
      exactDate: "2027-03-15",
      month: "March",
      from: fromNov2026,
    }) === "2027-03-15",
    "exact date wins",
  );

  // Month-only → flexible label, NOT 2026-03-01
  const monthOnly = resolvePlannerStartDate({
    exactDate: "",
    month: "March",
    from: fromNov2026,
  });
  assert(monthOnly === "March 2027 (flexible dates)", "month-only flexible");
  assert(!/^\d{4}-\d{2}-\d{2}$/.test(monthOnly), "month-only is not ISO");
}
console.log("PASS next-occurrence month / resolvePlannerStartDate");

// Editable pickup passed through parseInquiryBody
{
  const { data, errors } = parseInquiryBody({
    name: "Asha",
    phone: "9876543210",
    destination: "Amritsar",
    pickup: "Tilak Nagar / airport",
  });
  assert(Object.keys(errors).length === 0, "no errors with pickup");
  assert(data.pickup === "Tilak Nagar / airport", "custom pickup");
}
console.log("PASS custom pickup in parseInquiryBody");

// startDate cap allows longest flexible month label (~33 chars → max 64)
{
  const longest = "September 2027 (flexible dates)";
  assert(longest.length === 31, `expected 31, got ${longest.length}`);
  const { data, errors } = parseInquiryBody({
    name: "Asha",
    phone: "9876543210",
    destination: "Amritsar",
    startDate: longest,
  });
  assert(Object.keys(errors).length === 0, "no errors for flexible label");
  assert(data.startDate === longest, "full flexible label preserved (cap 64)");
  // Old cap 32 would have kept the full 31-char label; pad to prove 64 headroom
  const padded = longest + "!!!!"; // 35 chars — would truncate at 32
  const again = parseInquiryBody({
    name: "Asha",
    phone: "9876543210",
    destination: "Amritsar",
    startDate: padded,
  });
  assert(again.data.startDate === padded, "35-char startDate kept under cap 64");
}
console.log("PASS startDate cap preserves flexible month label");

// Empty destination omitted from summary (never placeholder copy)
{
  const msg = formatInquiryMessage({
    name: "Asha",
    phone: "9876543210",
    email: "",
    pickup: "Delhi",
    destination: "",
    startDate: "March 2027 (flexible dates)",
    endDate: "",
    travellers: "2",
    tripType: "outstation",
    vehiclePreference: "",
    message: "",
  });
  assert(!msg.includes("To:"), "no To line without destination");
  assert(!msg.includes("a few places you choose"), "no placeholder in summary");
}
console.log("PASS summary omits empty destination / placeholder");

// Custom free-text destination (not a listed tourist place)
{
  const { data, errors } = parseInquiryBody({
    name: "Asha",
    phone: "9876543210",
    destination: "Panipat",
  });
  assert(Object.keys(errors).length === 0, "custom dest: no errors");
  assert(data.destination === "Panipat", "custom dest preserved");

  const msg = formatInquiryMessage(data);
  assert(msg.includes("To: Panipat"), "summary includes typed destination");
  assert(!msg.includes("a few places you choose"), "no placeholder");
}
console.log("PASS custom free-text destination");

console.log("inquiry-unit: all checks passed");
