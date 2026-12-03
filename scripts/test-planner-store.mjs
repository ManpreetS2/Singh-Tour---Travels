/**
 * Unit: selectTripType merges only tripType; clean() keeps good fields;
 * old payloads (no v) still load.
 */
import assert from "node:assert/strict";

const store = new Map();
globalThis.sessionStorage = {
  getItem: (k) => (store.has(k) ? store.get(k) : null),
  setItem: (k, v) => {
    store.set(k, String(v));
  },
  removeItem: (k) => {
    store.delete(k);
  },
};

globalThis.document = {
  dispatchEvent() {
    return true;
  },
};

const {
  selectTripType,
  __resetPlannerStoreForTest,
  getPlannerSnapshotForTest,
} = await import("../src/lib/planner-store.tsx");

function seed(raw) {
  store.set("stt-planner-v4", JSON.stringify(raw));
  __resetPlannerStoreForTest(null);
  // Force reload from storage on next select
  __resetPlannerStoreForTest(raw);
}

// 1) Merge only tripType
seed({
  placeIds: ["rishikesh", "shimla"],
  customDestination: "",
  pickup: "Tilak Nagar",
  month: "March",
  exactDate: "",
  endDate: "",
  people: 3,
  tripType: "local",
  vehiclePreference: "ertiga",
  note: "window seat",
  name: "Asha",
  phone: "9818749172",
  email: "",
});

const before = getPlannerSnapshotForTest();
assert.equal(before.tripType, "local");
assert.deepEqual(before.placeIds, ["rishikesh", "shimla"]);
assert.equal(before.people, 3);
assert.equal(before.pickup, "Tilak Nagar");
assert.equal(before.note, "window seat");
assert.equal(before.name, "Asha");

const result = selectTripType("outstation", "services");
assert.equal(result.value, "outstation");
assert.equal(result.previous, "local");

const after = getPlannerSnapshotForTest();
assert.equal(after.tripType, "outstation");
assert.deepEqual(after.placeIds, ["rishikesh", "shimla"]);
assert.equal(after.people, 3);
assert.equal(after.pickup, "Tilak Nagar");
assert.equal(after.month, "March");
assert.equal(after.vehiclePreference, "ertiga");
assert.equal(after.note, "window seat");
assert.equal(after.name, "Asha");
assert.equal(after.phone, "9818749172");
assert.equal(after.v, 1);

// 2) other trip type
selectTripType("other", "services");
assert.equal(getPlannerSnapshotForTest().tripType, "other");
assert.deepEqual(getPlannerSnapshotForTest().placeIds, ["rishikesh", "shimla"]);

// 3) Invalid tripType falls back; people string coerced; bad placeIds dropped
store.set(
  "stt-planner-v4",
  JSON.stringify({
    placeIds: "shimla",
    people: "7",
    tripType: "helicopter",
    name: "Ok",
  }),
);
__resetPlannerStoreForTest(null);
// Re-hydrate via select with missing store memory reset then load
__resetPlannerStoreForTest({
  placeIds: "shimla",
  people: "7",
  tripType: "helicopter",
  name: "Ok",
});
const cleaned = getPlannerSnapshotForTest();
assert.deepEqual(cleaned.placeIds, []);
assert.equal(cleaned.people, 6);
assert.equal(cleaned.tripType, "outstation");
assert.equal(cleaned.name, "Ok");
assert.equal(cleaned.v, 1);

// 4) Older payload without v / customDestination still loads
__resetPlannerStoreForTest({
  placeIds: ["agra"],
  pickup: "Delhi",
  month: "May",
  people: 2,
  tripType: "airport",
  name: "Old",
  phone: "",
  email: "",
  note: "",
  vehiclePreference: "",
  exactDate: "",
  endDate: "",
});
const old = getPlannerSnapshotForTest();
assert.equal(old.customDestination, "");
assert.equal(old.v, 1);
assert.equal(old.tripType, "airport");
selectTripType("outstation");
assert.equal(getPlannerSnapshotForTest().placeIds[0], "agra");
assert.equal(getPlannerSnapshotForTest().tripType, "outstation");

// 5) Future v>1 must not be downgraded on read or selectTripType write
__resetPlannerStoreForTest({
  v: 3,
  placeIds: ["jaipur"],
  pickup: "Delhi",
  month: "June",
  people: 4,
  tripType: "local",
  name: "Future",
  phone: "",
  email: "",
  note: "",
  vehiclePreference: "",
  exactDate: "",
  endDate: "",
  customDestination: "",
});
assert.equal(getPlannerSnapshotForTest().v, 3);
assert.equal(getPlannerSnapshotForTest().tripType, "local");
selectTripType("other", "services");
const future = getPlannerSnapshotForTest();
assert.equal(future.v, 3, "must not rewrite v>1 down to STORE_VERSION");
assert.equal(future.tripType, "other");
assert.deepEqual(future.placeIds, ["jaipur"]);

console.log("PASS selectTripType merge + clean() + future v");
console.log("planner-store: all checks passed");
