/**
 * Unit: trip validation, delivery interpretation, stop ordering and
 * migration of payloads saved by the earlier planner.
 */
import assert from "node:assert/strict";

const storage = new Map();
globalThis.sessionStorage = {
  getItem: (k) => (storage.has(k) ? storage.get(k) : null),
  setItem: (k, v) => storage.set(k, String(v)),
  removeItem: (k) => storage.delete(k),
};
globalThis.document = { dispatchEvent: () => true };

const {
  validateTripDraft,
  interpretInquiryResponse,
  isValidIndiaPhone,
  parseInquiryBody,
  upcomingMonths,
  formatInquiryMessage,
  formatTextSummary,
  formatIndiaPhone,
} = await import("../src/lib/inquiry.ts");
const store = await import("../src/lib/planner-store.tsx");

const draft = {
  pickup: "Delhi",
  destination: "Amritsar",
  journeyType: "round-trip",
  dateMode: "flexible",
  exactDate: "",
  endDate: "",
  travellers: 4,
  name: "Asha",
  phone: "9876543210",
  email: "",
};
const today = "2026-12-02";
const fields = (over) =>
  validateTripDraft({ ...draft, ...over }, today).map((e) => e.field);

assert.deepEqual(fields({}), []);
assert.deepEqual(fields({ pickup: " ", destination: "", name: "", phone: "" }), [
  "pickup",
  "destination",
  "name",
  "phone",
]);
assert.deepEqual(fields({ dateMode: "exact" }), ["startDate"]);
assert.deepEqual(fields({ dateMode: "exact", exactDate: "2026-12-01" }), ["startDate"]);
assert.deepEqual(fields({ dateMode: "exact", exactDate: today }), []);
assert.deepEqual(
  fields({ dateMode: "exact", exactDate: "2026-12-10", endDate: "2026-12-09" }),
  ["endDate"],
);
// A leftover return date is irrelevant to a one-way or flexible trip.
assert.deepEqual(
  fields({ journeyType: "one-way", dateMode: "exact", exactDate: "2026-12-10", endDate: "2026-12-01" }),
  [],
);
assert.deepEqual(fields({ endDate: "2020-01-01" }), []);
for (const travellers of [0, 41, 2.5, Number.NaN]) {
  assert.deepEqual(fields({ travellers }), ["travellers"], String(travellers));
}
assert.deepEqual(fields({ email: "nope" }), ["email"]);
console.log("PASS trip validation");

for (const ok of [
  "9876543210",
  "+91 98765 43210",
  "098765-43210",
  "919876543210",
  "98765.43210",
  // Pasted from a phone's contacts: wrapped in invisible direction marks.
  "\u202a+91 98765 43210\u202c",
]) {
  assert.ok(isValidIndiaPhone(ok), ok);
}
for (const bad of ["12345", "1234567890", "+1 415 555 0100"]) {
  assert.ok(!isValidIndiaPhone(bad), bad);
}
assert.equal(formatIndiaPhone("098765-43210"), "+91 98765 43210");
assert.equal(formatIndiaPhone("12345"), "");
const messageFor = (over, field) =>
  validateTripDraft({ ...draft, ...over }, today).find((e) => e.field === field)?.message;
assert.match(messageFor({ phone: "+44 7700 900123" }, "phone"), /Indian mobile numbers only.*call or SMS/);
assert.match(messageFor({ phone: "0044 7700 900123" }, "phone"), /From abroad/);
assert.match(messageFor({ phone: "+91 12345" }, "phone"), /10-digit/);
assert.match(messageFor({ travellers: 45 }, "travellers"), /up to 8.*message or call/);
assert.match(messageFor({ travellers: 0 }, "travellers"), /at least 1/);
console.log("PASS phone numbers and limit messages");

const status = (code, body) => interpretInquiryResponse(code, body);
assert.deepEqual(status(200, { ok: true, mode: "live", delivered: "telegram" }), { status: "sent" });
assert.deepEqual(status(200, { ok: true, mode: "demo", delivered: "fallback", reason: "not_configured" }), { status: "not_configured" });
assert.deepEqual(status(200, { ok: true, mode: "live", delivered: "fallback", reason: "send_failed" }), { status: "failed", reason: "channel" });
// "delivered" without live mode is not proof of delivery.
assert.equal(status(200, { ok: true, delivered: "telegram" }).status, "failed");
assert.equal(status(200, null).status, "failed");
assert.deepEqual(status(429, {}), { status: "failed", reason: "rate_limited" });
assert.deepEqual(status(502, "<html>"), { status: "failed", reason: "server" });
assert.equal(status(400, { errors: { phone: "x" } }).status, "invalid");
assert.equal(status(400, { errors: {} }).status, "failed");
console.log("PASS delivery outcomes");

const parsed = parseInquiryBody({
  ...draft,
  startDate: "2026-02-31",
  journeyType: "teleport",
  duration: "forever",
});
assert.ok(parsed.errors.startDate, "impossible date refused");
assert.equal(parsed.data.journeyType ?? "", "");
assert.equal(parsed.data.duration ?? "", "");
const message = formatInquiryMessage({
  ...parseInquiryBody({ ...draft, journeyType: "one-way", duration: "2-3" }).data,
  name: "",
  phone: "",
});
assert.match(message, /Journey: One-way/);
assert.match(message, /Length: about 2–3 days/);
assert.doesNotMatch(message, /^(Name|Phone):/m);
const full = parseInquiryBody({ ...draft, email: "a@example.com", pickup: "Karol Bagh" }).data;
const text = formatTextSummary(full);
assert.match(text, /Name: Asha/);
assert.match(text, /Pickup: Karol Bagh/);
assert.doesNotMatch(text, /Phone:|Email:|9876543210|a@example/);
assert.match(formatTextSummary({ ...full, pickup: "" }), /Pickup: to be confirmed/);
const longList = "x".repeat(260);
assert.equal(parseInquiryBody({ ...draft, destination: longList }).data.destination, longList);
const months = upcomingMonths(new Date(2026, 11, 2));
assert.equal(months.length, 12);
assert.deepEqual(months.slice(0, 2), [
  { month: "December", year: 2026 },
  { month: "January", year: 2027 },
]);
console.log("PASS payload sanitising, message and months");

const names = () => store.orderedStops(store.getPlannerSnapshotForTest()).map((s) => s.name);

// A payload saved by the earlier planner: no journey, dateMode or stopOrder.
store.__resetPlannerStoreForTest(null);
storage.set(
  store.KEY,
  JSON.stringify({ v: 1, placeIds: ["agra"], customDestination: "Panipat", exactDate: "2027-03-01", pickup: "Delhi" }),
);
store.__resetPlannerStoreForTest({
  placeIds: ["agra"],
  customDestination: "Panipat",
});
assert.equal(store.getPlannerSnapshotForTest().journey, "round-trip");
assert.equal(names().length, 2);

store.__resetPlannerStoreForTest(null);
assert.equal(store.getPlannerSnapshotForTest().month, "", "no month is assumed");
store.addCustomDestination("Panipat", "planner");
store.addPlace("agra", "planner");
store.addCustomDestination("Karnal", "planner");
assert.deepEqual(names(), ["Panipat", "Agra", "Karnal"], "order of choosing");
const keys = () => store.orderedStops(store.getPlannerSnapshotForTest()).map((s) => s.key);
assert.equal(store.moveStop(keys()[2], -1), true);
assert.deepEqual(names(), ["Panipat", "Karnal", "Agra"]);
assert.equal(store.moveStop(keys()[0], -1), false, "cannot move past the start");
store.removePlace("agra", "planner");
store.addPlace("jaipur", "planner");
assert.deepEqual(names(), ["Panipat", "Karnal", "Jaipur"]);
// Sections that read the raw lists see the same relative order.
store.addPlace("shimla", "planner");
store.moveStop(keys()[3], -1);
store.moveStop(keys()[2], -1);
store.moveStop(keys()[1], -1);
assert.deepEqual(names(), ["Shimla", "Panipat", "Karnal", "Jaipur"]);
const after = store.getPlannerSnapshotForTest();
assert.deepEqual(after.placeIds, ["shimla", "jaipur"]);
assert.equal(after.customDestination, "Panipat, Karnal");
store.moveStop(keys()[2], -1);
assert.equal(store.getPlannerSnapshotForTest().customDestination, "Karnal, Panipat");
// The largest supported selection fits.
store.__resetPlannerStoreForTest(null);
for (const c of ["A", "B", "C"]) {
  assert.equal(store.addCustomDestination(c.repeat(40), "planner").action, "add");
}
for (const id of ["shimla", "manali", "ladakh", "amritsar", "delhi", "agra", "jaipur", "rishikesh", "haridwar", "kedarnath", "vaishno-devi", "srinagar"]) {
  assert.equal(store.addPlace(id, "routes").action, "add", id);
}
store.__resetPlannerStoreForTest({ month: "Smarch" });
assert.equal(store.getPlannerSnapshotForTest().month, "", "unknown month dropped");
console.log("PASS stop ordering and migration");

store.__resetPlannerStoreForTest({ v: 3, placeIds: ["jaipur"], name: "Asha", phone: "9876543210", people: 400 });
store.clearTrip();
const cleared = store.getPlannerSnapshotForTest();
assert.deepEqual(cleared.placeIds, []);
assert.equal(cleared.name, "Asha");
assert.equal(cleared.v, 3);
store.clearTrip({ forgetContact: true });
const forgotten = store.getPlannerSnapshotForTest();
assert.deepEqual([forgotten.name, forgotten.phone, forgotten.email], ["", "", ""]);
console.log("PASS clear trip");

console.log("planner-logic: all checks passed");
