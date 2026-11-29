"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useSyncExternalStore,
  type ReactNode,
} from "react";

const STORAGE_KEY = "stt-planner-v4";
const STORE_VERSION = 1;

/** Trip types the planner recognises (S3 writes outstation | other only). */
export const PLANNER_TRIP_TYPES = [
  "outstation",
  "local",
  "airport",
  "pilgrimage",
  "other",
] as const;
export type PlannerTripType = (typeof PLANNER_TRIP_TYPES)[number];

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
};

const defaults: PlannerState = {
  v: STORE_VERSION,
  placeIds: [],
  customDestination: "",
  pickup: "Delhi",
  month: "December",
  exactDate: "",
  endDate: "",
  people: 4,
  tripType: "outstation",
  vehiclePreference: "",
  note: "",
  name: "",
  phone: "",
  email: "",
};

type PlannerContextValue = {
  state: PlannerState;
  hydrated: boolean;
  setField: <K extends keyof PlannerState>(
    key: K,
    value: PlannerState[K],
  ) => void;
  addPlace: (id: string) => void;
  removePlace: (id: string) => void;
  togglePlace: (id: string) => void;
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
      .slice(0, 20);
  }

  next.customDestination = asString(o.customDestination);
  next.pickup = asString(o.pickup) || defaults.pickup;
  next.month = asString(o.month) || defaults.month;
  next.exactDate = asString(o.exactDate, 64);
  next.endDate = asString(o.endDate, 64);

  if (typeof o.people === "number" && Number.isFinite(o.people)) {
    next.people = Math.min(99, Math.max(1, Math.round(o.people)));
  } else if (typeof o.people === "string" && /^\d+$/.test(o.people.trim())) {
    next.people = Math.min(99, Math.max(1, parseInt(o.people.trim(), 10)));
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

  const v = o.v;
  if (typeof v === "number" && Number.isFinite(v) && v >= 1) {
    // Keep a future schema version as-is — never downgrade v>STORE_VERSION.
    next.v = Math.floor(v);
  } else {
    next.v = STORE_VERSION;
  }

  return next;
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

function write(updater: (prev: PlannerState) => PlannerState): boolean {
  memory = updater(memory);
  const persisted = persist(memory);
  emit();
  return persisted;
}

/**
 * Module-level writer for islands outside PlannerProvider (e.g. Services).
 * Merges only tripType — never overwrites places, dates, or contact fields.
 */
export function selectTripType(
  value: PlannerTripType | string,
  source: string = "services",
): { previous: string; value: string; persisted: boolean } {
  if (!clientHydrated) {
    memory = loadStored();
    clientHydrated = true;
  }
  const trip = asString(value, 40);
  const nextType = (PLANNER_TRIP_TYPES as readonly string[]).includes(trip)
    ? trip
    : defaults.tripType;
  const previous = memory.tripType;
  const persisted = write((prev) => ({
    ...prev,
    // Do not rewrite a future payload's v downward.
    ...(typeof prev.v === "number" && prev.v > STORE_VERSION
      ? {}
      : { v: STORE_VERSION }),
    tripType: nextType,
  }));

  if (typeof document !== "undefined") {
    document.dispatchEvent(
      new CustomEvent("stt:planner-change", {
        detail: {
          field: "tripType",
          value: nextType,
          previous,
          source,
          persisted,
        },
      }),
    );
  }

  return { previous, value: nextType, persisted };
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
      write((prev) => ({ ...prev, [key]: value }));
    },
    [],
  );

  const addPlace = useCallback((id: string) => {
    write((prev) =>
      prev.placeIds.includes(id)
        ? prev
        : { ...prev, placeIds: [...prev.placeIds, id] },
    );
  }, []);

  const removePlace = useCallback((id: string) => {
    write((prev) => ({
      ...prev,
      placeIds: prev.placeIds.filter((p) => p !== id),
    }));
  }, []);

  const togglePlace = useCallback((id: string) => {
    write((prev) => ({
      ...prev,
      placeIds: prev.placeIds.includes(id)
        ? prev.placeIds.filter((p) => p !== id)
        : [...prev.placeIds, id],
    }));
  }, []);

  const reset = useCallback(() => {
    write(() => ({ ...defaults }));
  }, []);

  const value = useMemo(
    () => ({
      state,
      hydrated,
      setField,
      addPlace,
      removePlace,
      togglePlace,
      reset,
    }),
    [state, hydrated, setField, addPlace, removePlace, togglePlace, reset],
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
