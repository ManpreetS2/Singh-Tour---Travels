/**
 * §4 Destination Discovery planner-store scenarios.
 * Run: npx tsx scripts/test-planner-destinations.mjs
 */
import assert from "node:assert/strict";

const store = new Map();
let storageBlocked = false;
globalThis.sessionStorage = {
  getItem: (k) => {
    if (storageBlocked) throw new Error("blocked");
    return store.has(k) ? store.get(k) : null;
  },
  setItem: (k, v) => {
    if (storageBlocked) throw new Error("blocked");
    store.set(k, String(v));
  },
  removeItem: (k) => {
    if (storageBlocked) throw new Error("blocked");
    store.delete(k);
  },
};

const events = [];
globalThis.document = {
  dispatchEvent(ev) {
    events.push(ev.detail);
    return true;
  },
};

const {
  addPlace,
  removePlace,
  togglePlace,
  addCustomDestination,
  removeCustomDestination,
  validateCustom,
  customList,
  __resetPlannerStoreForTest,
  getPlannerSnapshotForTest,
  LIMITS,
} = await import("../src/lib/planner-store.tsx");

function seed(raw) {
  storageBlocked = false;
  store.clear();
  events.length = 0;
  __resetPlannerStoreForTest(raw);
}

function nonPlanner(s) {
  return {
    pickup: s.pickup,
    month: s.month,
    people: s.people,
    tripType: s.tripType,
    note: s.note,
    name: s.name,
    phone: s.phone,
    email: s.email,
    vehiclePreference: s.vehiclePreference,
    exactDate: s.exactDate,
    endDate: s.endDate,
    v: s.v,
  };
}

const seeded = {
  placeIds: ["rishikesh", "shimla"],
  customDestination: "Nainital",
  pickup: "Tilak Nagar",
  month: "March",
  exactDate: "",
  endDate: "",
  people: 3,
  tripType: "outstation",
  vehiclePreference: "",
  note: "Two elderly parents travelling",
  name: "Asha",
  phone: "",
  email: "",
  v: 1,
};

seed(seeded);
const baseline = nonPlanner(getPlannerSnapshotForTest());

// 1. add agra → add
let r = addPlace("agra", "destinations");
assert.equal(r.action, "add");
assert.deepEqual(getPlannerSnapshotForTest().placeIds, [
  "rishikesh",
  "shimla",
  "agra",
]);
assert.equal(events.at(-1).source, "destinations");
assert.equal(events.at(-1).field, "placeIds");

// 2. " AGRA " → noop
r = addPlace(" AGRA ", "destinations");
assert.equal(r.action, "noop");

// 3. Toggle off → remove; toggle on → add
r = togglePlace("agra");
assert.equal(r.action, "remove");
r = togglePlace("agra");
assert.equal(r.action, "add");

// 4. goa → invalid, no event
events.length = 0;
r = addPlace("goa");
assert.equal(r.action, "invalid");
assert.equal(events.length, 0);

// 5. "  Mussoorie  " → "Nainital, Mussoorie"
r = addCustomDestination("  Mussoorie  ");
assert.equal(r.action, "add");
assert.equal(getPlannerSnapshotForTest().customDestination, "Nainital, Mussoorie");

// 6. "mussoorie" and "MUSSOORIE." → noop
r = addCustomDestination("mussoorie");
assert.equal(r.action, "noop");
r = addCustomDestination("MUSSOORIE.");
assert.equal(r.action, "noop");

// 7. "Taj   Mahal" → mapped to agra, noop (already in)
r = addCustomDestination("Taj   Mahal");
assert.equal(r.mapped, "agra");
assert.equal(r.action, "noop");

// 8. "katra" → adds vaishno-devi
r = addCustomDestination("katra");
assert.equal(r.mapped, "vaishno-devi");
assert.equal(r.action, "add");
assert.ok(getPlannerSnapshotForTest().placeIds.includes("vaishno-devi"));

// 9. Rejected validations
for (const [text, err] of [
  ["", "empty"],
  ["a", "empty"],
  ["12345", "noletters"],
  ["https://x.com", "chars"],
  ["<script>", "chars"],
  ["Ooty, Coorg", "multi"],
  ["x".repeat(41), "long"],
]) {
  const v = validateCustom(text);
  assert.equal(v.ok, false, text);
  assert.equal(v.error, err, text);
  events.length = 0;
  const before = JSON.stringify(getPlannerSnapshotForTest());
  r = addCustomDestination(text);
  assert.equal(r.action, "rejected", text);
  assert.equal(JSON.stringify(getPlannerSnapshotForTest()), before);
  assert.equal(events.length, 0, text);
}

// 10. Kasauli → 3rd custom; Lansdowne → full
// current custom: Nainital, Mussoorie — need one more then full
r = addCustomDestination("Kasauli");
assert.equal(r.action, "add");
assert.equal(customList(getPlannerSnapshotForTest().customDestination).length, 3);
r = addCustomDestination("Lansdowne");
assert.equal(r.action, "full");

// 11. Remove "nainital" → "Mussoorie, Kasauli"
r = removeCustomDestination("nainital");
assert.equal(r.action, "remove");
assert.equal(
  getPlannerSnapshotForTest().customDestination,
  "Mussoorie, Kasauli",
);

// 12. Remove shimla
r = removePlace("shimla");
assert.equal(r.action, "remove");
assert.ok(!getPlannerSnapshotForTest().placeIds.includes("shimla"));

// 13. DEST_MAX: the largest supported selection fits (12 places + 3 × 40 chars)
seed({
  ...seeded,
  placeIds: [
    "shimla",
    "manali",
    "ladakh",
    "amritsar",
    "delhi",
    "agra",
    "jaipur",
    "rishikesh",
    "haridwar",
    "kedarnath",
    "vaishno-devi",
    "srinagar",
  ],
  customDestination: `${"A".repeat(40)}, ${"B".repeat(40)}`,
});
r = addCustomDestination("C".repeat(40));
assert.equal(r.action, "add");

// Non-planner fields unchanged after main sequence
seed(seeded);
addPlace("agra");
addCustomDestination("Mussoorie");
removePlace("shimla");
assert.deepEqual(nonPlanner(getPlannerSnapshotForTest()), {
  ...baseline,
});

// Storage blocked → memory still updates, persisted:false
seed(seeded);
storageBlocked = true;
events.length = 0;
r = addPlace("delhi");
assert.equal(r.action, "add");
assert.equal(r.persisted, false);
assert.equal(events.at(-1).persisted, false);
assert.ok(getPlannerSnapshotForTest().placeIds.includes("delhi"));

// v>1 kept
seed({ ...seeded, v: 3, placeIds: ["jaipur"] });
assert.equal(getPlannerSnapshotForTest().v, 3);
addPlace("agra");
assert.equal(getPlannerSnapshotForTest().v, 3);

// Dupes / caps sanity
assert.equal(LIMITS.MAX_CUSTOM, 3);
assert.equal(LIMITS.DEST_MAX, 300);

console.log("PASS destinations planner-store §4 scenarios");
