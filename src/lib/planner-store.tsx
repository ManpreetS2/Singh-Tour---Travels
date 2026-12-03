"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import {
  getPlace,
  PLACE_ALIASES,
  PLANNER_PLACE_IDS,
  placeOrder,
} from "@/lib/destinations";
import { MAX_DESTINATION, MAX_TRAVELLERS, MONTH_NAMES } from "@/lib/inquiry";

const STORAGE_KEY = "stt-planner-v4";
const STORE_VERSION = 1;

const MAX_PLACES = 20;
const MAX_CUSTOM = 3;
const CUSTOM_MIN = 2;
const CUSTOM_MAX = 40;
/** Holds every listed place plus the typed ones; shared with the server cap. */
const DEST_MAX = MAX_DESTINATION;

/** Trip types the planner recognises (S3 writes outstation | other only). */
export const PLANNER_TRIP_TYPES = [
  "outstation",
  "local",
  "airport",
  "pilgrimage",
  "other",
] as const;
export type PlannerTripType = (typeof PLANNER_TRIP_TYPES)[number];

export type PlannerJourney = "round-trip" | "one-way";
export type PlannerDateMode = "flexible" | "exact";
const DURATIONS = ["", "1", "2-3", "4-6", "7+"] as const;

export type PlannerState = {
  v: number;
  placeIds: string[];
  /** Free-text destination (typed); may combine with listed placeIds. */
  customDestination: string;
  pickup: string;
  month: string;
  exactDate: string;
  endDate: string;
  people: number;
  tripType: PlannerTripType | string;
  vehiclePreference: string;
  note: string;
  name: string;
  phone: string;
  email: string;
  journey: PlannerJourney;
  dateMode: PlannerDateMode;
  /** Approximate length when dates are flexible. */
  duration: string;
  /** Visit order across listed and typed stops; see orderedStops(). */
  stopOrder: string[];
};

const defaults: PlannerState = {
  v: STORE_VERSION,
  placeIds: [],
  customDestination: "",
  pickup: "Delhi",
  // "" = no month chosen. A hardcoded month would claim a choice nobody made.
  month: "",
  exactDate: "",
  endDate: "",
  people: 4,
  tripType: "outstation",
  vehiclePreference: "",
  note: "",
  name: "",
  phone: "",
  email: "",
  journey: "round-trip",
  dateMode: "flexible",
  duration: "",
  stopOrder: [],
};

export type PlaceAction = "add" | "remove" | "noop" | "invalid" | "full" | "rejected";

export type PlaceResult = {
  action: PlaceAction;
  value: string;
  persisted?: boolean;
  mapped?: string;
  typed?: string;
  msg?: string;
  error?: string;
};

type PlannerContextValue = {
  state: PlannerState;
  hydrated: boolean;
  setField: <K extends keyof PlannerState>(
    key: K,
    value: PlannerState[K],
  ) => void;
  addPlace: (id: string, source?: string) => PlaceResult;
  removePlace: (id: string, source?: string) => PlaceResult;
  togglePlace: (id: string, source?: string) => PlaceResult;
  addCustomDestination: (text: string, source?: string) => PlaceResult;
  removeCustomDestination: (entry: string, source?: string) => PlaceResult;
  reset: () => void;
};

const PlannerContext = createContext<PlannerContextValue | null>(null);

/* ——— external store (sessionStorage) — avoids setState-in-effect ——— */

let memory: PlannerState = { ...defaults };
let clientHydrated = false;
const listeners = new Set<() => void>();

function asString(value: unknown, max = 2000): string {
  if (typeof value !== "string") return "";
  return value.length > max ? value.slice(0, max) : value;
}

function clean(raw: unknown): PlannerState {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    return { ...defaults };
  }
  const o = raw as Record<string, unknown>;
  const next: PlannerState = { ...defaults };

  if (Array.isArray(o.placeIds)) {
    next.placeIds = o.placeIds
      .filter((id): id is string => typeof id === "string" && id.length > 0)
      .map((id) => id.slice(0, 40))
      .slice(0, MAX_PLACES);
  }

  next.customDestination = asString(o.customDestination);
  // A pickup the customer cleared stays cleared across reloads.
  next.pickup =
    typeof o.pickup === "string" ? asString(o.pickup, 120) : defaults.pickup;
  const month = asString(o.month, 16);
  next.month = (MONTH_NAMES as readonly string[]).includes(month)
    ? month
    : defaults.month;
  next.exactDate = asString(o.exactDate, 64);
  next.endDate = asString(o.endDate, 64);

  if (typeof o.people === "number" && Number.isFinite(o.people)) {
    next.people = clampPeople(o.people);
  } else if (typeof o.people === "string" && /^\d+$/.test(o.people.trim())) {
    next.people = clampPeople(parseInt(o.people.trim(), 10));
  }

  const trip = asString(o.tripType, 40);
  next.tripType = (PLANNER_TRIP_TYPES as readonly string[]).includes(trip)
    ? trip
    : defaults.tripType;

  next.vehiclePreference = asString(o.vehiclePreference, 40);
  next.note = asString(o.note);
  next.name = asString(o.name, 80);
  next.phone = asString(o.phone, 24);
  next.email = asString(o.email, 120);

  next.journey = o.journey === "one-way" ? "one-way" : defaults.journey;
  // Payloads saved before dateMode existed: an exact date implies exact mode.
  next.dateMode =
    o.dateMode === "exact" || o.dateMode === "flexible"
      ? o.dateMode
      : next.exactDate
        ? "exact"
        : "flexible";
  const duration = asString(o.duration, 8);
  next.duration = (DURATIONS as readonly string[]).includes(duration)
    ? duration
    : "";
  if (Array.isArray(o.stopOrder)) {
    next.stopOrder = o.stopOrder
      .filter((k): k is string => typeof k === "string")
      .slice(0, MAX_PLACES * 2);
  }

  const v = o.v;
  if (typeof v === "number" && Number.isFinite(v) && v >= 1) {
    // Keep a future schema version as-is — never downgrade v>STORE_VERSION.
    next.v = Math.floor(v);
  } else {
    next.v = STORE_VERSION;
  }

  return withStopOrder(next);
}

function clampPeople(n: number): number {
  return Math.min(MAX_TRAVELLERS, Math.max(1, Math.round(n)));
}

function loadStored(): PlannerState {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...defaults };
    return clean(JSON.parse(raw));
  } catch {
    return { ...defaults };
  }
}

function persist(next: PlannerState): boolean {
  try {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    return true;
  } catch {
    /* Safari private / blocked storage — keep memory only */
    return false;
  }
}

function emit() {
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function getServerSnapshot(): PlannerState {
  return defaults;
}

function getSnapshot(): PlannerState {
  if (!clientHydrated) {
    memory = loadStored();
    clientHydrated = true;
  }
  return memory;
}

function ensureHydrated() {
  if (!clientHydrated) {
    memory = loadStored();
    clientHydrated = true;
  }
}

function write(updater: (prev: PlannerState) => PlannerState): boolean {
  memory = withStopOrder(updater(memory));
  const persisted = persist(memory);
  emit();
  return persisted;
}

function keepVersion(prev: PlannerState): Partial<PlannerState> {
  return typeof prev.v === "number" && prev.v > STORE_VERSION
    ? {}
    : { v: STORE_VERSION };
}

function dispatchChange(detail: Record<string, unknown>) {
  if (typeof document === "undefined") return;
  document.dispatchEvent(
    new CustomEvent("stt:planner-change", {
      detail: { source: "destinations", ...detail },
    }),
  );
}

/* ——— normalisation (S4 §4) ——— */

export function normId(id: string): string {
  return String(id ?? "")
    .trim()
    .toLowerCase();
}

export function normText(t: string): string {
  return String(t ?? "")
    .normalize("NFC")
    .replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u2028\u2029\ufeff]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/^[\s.\-–—_·•]+|[\s.\-–—_·•]+$/g, "");
}

export function key(t: string): string {
  return normText(t)
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[’'`]/g, "")
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();
}

export function customList(cd: string): string[] {
  return cd.split(",").map(normText).filter(Boolean);
}

export type PlannerStop = {
  key: string;
  name: string;
  /** Set for the listed places that have photography. */
  placeId?: string;
};

function presentStops(st: {
  placeIds: string[];
  customDestination: string;
}): Map<string, PlannerStop> {
  const out = new Map<string, PlannerStop>();
  for (const id of st.placeIds) {
    const place = getPlace(id);
    if (place) out.set(`p:${id}`, { key: `p:${id}`, name: place.name, placeId: id });
  }
  for (const name of customList(st.customDestination)) {
    const k = `c:${key(name) || name}`;
    if (!out.has(k)) out.set(k, { key: k, name });
  }
  return out;
}

/** Saved order first (minus removed stops), then anything newly added. */
function withStopOrder(st: PlannerState): PlannerState {
  const present = presentStops(st);
  const saved = [...new Set(st.stopOrder)].filter((k) => present.has(k));
  const order = [
    ...saved,
    ...[...present.keys()].filter((k) => !saved.includes(k)),
  ];
  const same =
    order.length === st.stopOrder.length &&
    order.every((k, i) => k === st.stopOrder[i]);
  return same ? st : { ...st, stopOrder: order };
}

/** Listed and typed destinations as one list, in the customer's order. */
export function orderedStops(st: PlannerState): PlannerStop[] {
  const present = presentStops(st);
  return withStopOrder(st)
    .stopOrder.map((k) => present.get(k))
    .filter((s): s is PlannerStop => Boolean(s));
}

/** Swap a stop with its neighbour. delta -1 = earlier, +1 = later. */
export function moveStop(stopKey: string, delta: -1 | 1): boolean {
  ensureHydrated();
  const order = withStopOrder(memory).stopOrder.slice();
  const from = order.indexOf(stopKey);
  const to = from + delta;
  if (from < 0 || to < 0 || to >= order.length) return false;
  [order[from], order[to]] = [order[to], order[from]];
  write((prev) => ({
    ...prev,
    ...keepVersion(prev),
    ...reorderSources(prev, order),
    stopOrder: order,
  }));
  return true;
}

/**
 * Put placeIds and the typed list in the same relative order as the stops, so
 * other sections that read them (the Destinations tray) agree with the planner.
 */
function reorderSources(
  st: PlannerState,
  order: string[],
): Pick<PlannerState, "placeIds" | "customDestination"> {
  const rank = (k: string) => {
    const i = order.indexOf(k);
    return i < 0 ? order.length : i;
  };
  return {
    placeIds: [...st.placeIds].sort((a, b) => rank(`p:${a}`) - rank(`p:${b}`)),
    customDestination: customList(st.customDestination)
      .sort((a, b) => rank(`c:${key(a) || a}`) - rank(`c:${key(b) || b}`))
      .join(", "),
  };
}

/** Start the trip over. Contact details stay unless the customer says so. */
export function clearTrip({ forgetContact = false } = {}): void {
  ensureHydrated();
  write((prev) => ({
    ...defaults,
    v: prev.v,
    ...(forgetContact
      ? {}
      : { name: prev.name, phone: prev.phone, email: prev.email }),
  }));
  dispatchChange({ field: "trip", action: "clear", source: "planner" });
}

/** Current state for event handlers that run right after a write. */
export function readPlanner(): PlannerState {
  ensureHydrated();
  return memory;
}

function placeName(id: string): string {
  return getPlace(id)?.name ?? id;
}

function destLength(st: { placeIds: string[]; customDestination: string }): number {
  const names = st.placeIds.map(placeName);
  const c = st.customDestination.trim();
  return [...names, ...(c ? [c] : [])].join(", ").length;
}

const LOOKUP: Record<string, string> = {};
for (const id of PLANNER_PLACE_IDS) {
  LOOKUP[key(id)] = id;
  const p = getPlace(id);
  if (p) LOOKUP[key(p.name)] = id;
  for (const a of PLACE_ALIASES[id] ?? []) LOOKUP[key(a)] = id;
}

/**
 * Module-level writer for islands outside PlannerProvider (e.g. Services).
 * Merges only tripType — never overwrites places, dates, or contact fields.
 */
export function selectTripType(
  value: PlannerTripType | string,
  source: string = "services",
): { previous: string; value: string; persisted: boolean } {
  ensureHydrated();
  const trip = asString(value, 40);
  const nextType = (PLANNER_TRIP_TYPES as readonly string[]).includes(trip)
    ? trip
    : defaults.tripType;
  const previous = memory.tripType;
  const persisted = write((prev) => ({
    ...prev,
    ...keepVersion(prev),
    tripType: nextType,
  }));

  dispatchChange({
    field: "tripType",
    value: nextType,
    previous,
    source,
    persisted,
  });

  return { previous, value: nextType, persisted };
}

export function validateCustom(
  text: string,
): { ok: true; value: string } | { ok: false; error: string; msg: string } {
  const v = normText(text);
  if (v.length < CUSTOM_MIN) {
    return {
      ok: false,
      error: "empty",
      msg: "Type a place name, at least 2 letters.",
    };
  }
  if (v.length > CUSTOM_MAX) {
    return {
      ok: false,
      error: "long",
      msg: `Keep it under ${CUSTOM_MAX} characters. Add details in the planner note.`,
    };
  }
  if (!/\p{L}/u.test(v)) {
    return {
      ok: false,
      error: "noletters",
      msg: "Type a place name using letters.",
    };
  }
  if (/[<>{}\[\]\\|]|:\/\/|www\./i.test(v)) {
    return {
      ok: false,
      error: "chars",
      msg: "Type just the place name, without links or symbols.",
    };
  }
  if (/[,;]/.test(v)) {
    return {
      ok: false,
      error: "multi",
      msg: "Add one place at a time.",
    };
  }
  return { ok: true, value: v };
}

export function addPlace(
  id: string,
  source: string = "destinations",
): PlaceResult {
  ensureHydrated();
  const pid = normId(id);
  const prev = memory;
  if (!(PLANNER_PLACE_IDS as readonly string[]).includes(pid)) {
    return { action: "invalid", value: pid };
  }
  if (prev.placeIds.includes(pid)) {
    dispatchChange({
      field: "placeIds",
      action: "noop",
      value: pid,
      previous: prev.placeIds.slice(),
      placeIds: prev.placeIds.slice(),
      persisted: true,
      source,
    });
    return { action: "noop", value: pid };
  }
  const next = [...prev.placeIds, pid];
  if (
    next.length > MAX_PLACES ||
    destLength({ placeIds: next, customDestination: prev.customDestination }) >
      DEST_MAX
  ) {
    return { action: "full", value: pid };
  }
  const persisted = write((p) => ({
    ...p,
    ...keepVersion(p),
    placeIds: next,
  }));
  dispatchChange({
    field: "placeIds",
    action: "add",
    value: pid,
    previous: prev.placeIds.slice(),
    placeIds: next.slice(),
    persisted,
    source,
  });
  return { action: "add", value: pid, persisted };
}

export function removePlace(
  id: string,
  source: string = "destinations",
): PlaceResult {
  ensureHydrated();
  const pid = normId(id);
  const prev = memory;
  if (!prev.placeIds.includes(pid)) {
    return { action: "noop", value: pid };
  }
  const next = prev.placeIds.filter((x) => x !== pid);
  const persisted = write((p) => ({
    ...p,
    ...keepVersion(p),
    placeIds: next,
  }));
  dispatchChange({
    field: "placeIds",
    action: "remove",
    value: pid,
    previous: prev.placeIds.slice(),
    placeIds: next.slice(),
    persisted,
    source,
  });
  return { action: "remove", value: pid, persisted };
}

export function togglePlace(
  id: string,
  source: string = "destinations",
): PlaceResult {
  ensureHydrated();
  return memory.placeIds.includes(normId(id))
    ? removePlace(id, source)
    : addPlace(id, source);
}

export function addCustomDestination(
  text: string,
  source: string = "destinations",
): PlaceResult {
  ensureHydrated();
  const chk = validateCustom(text);
  if (!chk.ok) {
    return { action: "rejected", value: text, error: chk.error, msg: chk.msg };
  }
  const v = chk.value;
  const k = key(v);
  const prev = memory;

  if (LOOKUP[k]) {
    const r = addPlace(LOOKUP[k], source);
    return { ...r, mapped: LOOKUP[k], typed: v };
  }

  const list = customList(prev.customDestination);
  if (list.some((x) => key(x) === k)) {
    dispatchChange({
      field: "customDestination",
      action: "noop",
      value: v,
      previous: prev.customDestination,
      customDestination: prev.customDestination,
      persisted: true,
      source,
    });
    return { action: "noop", value: v };
  }
  if (list.length >= MAX_CUSTOM) {
    return {
      action: "full",
      value: v,
      msg: `You can add up to ${MAX_CUSTOM} of your own places here. Add more in the planner note.`,
    };
  }
  const cd = prev.customDestination.trim()
    ? `${prev.customDestination.trim().replace(/[,\s]+$/, "")}, ${v}`
    : v;
  if (destLength({ placeIds: prev.placeIds, customDestination: cd }) > DEST_MAX) {
    return {
      action: "full",
      value: v,
      msg: "Your list of places is full. Remove one first.",
    };
  }
  const persisted = write((p) => ({
    ...p,
    ...keepVersion(p),
    customDestination: cd,
  }));
  dispatchChange({
    field: "customDestination",
    action: "add",
    value: v,
    previous: prev.customDestination,
    customDestination: cd,
    persisted,
    source,
  });
  return { action: "add", value: v, persisted };
}

export function removeCustomDestination(
  entry: string,
  source: string = "destinations",
): PlaceResult {
  ensureHydrated();
  const k = key(entry);
  const prev = memory;
  const list = customList(prev.customDestination);
  const keep = list.filter((x) => key(x) !== k);
  if (keep.length === list.length) {
    return { action: "noop", value: entry };
  }
  const cd = keep.join(", ");
  const persisted = write((p) => ({
    ...p,
    ...keepVersion(p),
    customDestination: cd,
  }));
  dispatchChange({
    field: "customDestination",
    action: "remove",
    value: normText(entry),
    previous: prev.customDestination,
    customDestination: cd,
    persisted,
    source,
  });
  return { action: "remove", value: normText(entry), persisted };
}

/** Test / advanced: read cleaned snapshot without React. */
export function getPlannerSnapshotForTest(): PlannerState {
  return { ...getSnapshot() };
}

/** Test helper: seed memory + storage (jsdom / happy-dom / browser). */
export function __resetPlannerStoreForTest(seed?: Partial<PlannerState> | null) {
  clientHydrated = true;
  if (seed === null) {
    memory = { ...defaults };
    try {
      sessionStorage.removeItem(STORAGE_KEY);
    } catch {
      /* ignore */
    }
    emit();
    return;
  }
  memory = clean({ ...defaults, ...seed });
  persist(memory);
  emit();
}

export const KEY = STORAGE_KEY;
export const LIMITS = {
  MAX_PLACES,
  MAX_CUSTOM,
  CUSTOM_MIN,
  CUSTOM_MAX,
  DEST_MAX,
} as const;

/** Stage opener when no pin yet. */
export const DEFAULT_PIN = placeOrder[0] ?? "shimla";

function useIsClient() {
  return useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
}

export function PlannerProvider({ children }: { children: ReactNode }) {
  const state = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const hydrated = useIsClient();

  const setField = useCallback(
    <K extends keyof PlannerState>(key: K, value: PlannerState[K]) => {
      write((prev) => ({ ...prev, ...keepVersion(prev), [key]: value }));
    },
    [],
  );

  const addPlaceCb = useCallback(
    (id: string, source = "destinations") => addPlace(id, source),
    [],
  );
  const removePlaceCb = useCallback(
    (id: string, source = "destinations") => removePlace(id, source),
    [],
  );
  const togglePlaceCb = useCallback(
    (id: string, source = "destinations") => togglePlace(id, source),
    [],
  );
  const addCustomCb = useCallback(
    (text: string, source = "destinations") =>
      addCustomDestination(text, source),
    [],
  );
  const removeCustomCb = useCallback(
    (entry: string, source = "destinations") =>
      removeCustomDestination(entry, source),
    [],
  );

  const reset = useCallback(() => {
    write(() => ({ ...defaults }));
  }, []);

  const value = useMemo(
    () => ({
      state,
      hydrated,
      setField,
      addPlace: addPlaceCb,
      removePlace: removePlaceCb,
      togglePlace: togglePlaceCb,
      addCustomDestination: addCustomCb,
      removeCustomDestination: removeCustomCb,
      reset,
    }),
    [
      state,
      hydrated,
      setField,
      addPlaceCb,
      removePlaceCb,
      togglePlaceCb,
      addCustomCb,
      removeCustomCb,
      reset,
    ],
  );

  return (
    <PlannerContext.Provider value={value}>{children}</PlannerContext.Provider>
  );
}

export function usePlanner() {
  const ctx = useContext(PlannerContext);
  if (!ctx) throw new Error("usePlanner must be used within PlannerProvider");
  return ctx;
}
