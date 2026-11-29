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

export type PlannerState = {
  placeIds: string[];
  /** Free-text destination (typed); may combine with listed placeIds. */
  customDestination: string;
  pickup: string;
  month: string;
  exactDate: string;
  endDate: string;
  people: number;
  tripType: string;
  vehiclePreference: string;
  note: string;
  name: string;
  phone: string;
  email: string;
};

const defaults: PlannerState = {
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

let memory: PlannerState = defaults;
let clientHydrated = false;
const listeners = new Set<() => void>();

function loadStored(): PlannerState {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return defaults;
    return { ...defaults, ...(JSON.parse(raw) as Partial<PlannerState>) };
  } catch {
    return defaults;
  }
}

function persist(next: PlannerState) {
  try {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    /* ignore quota */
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

function write(updater: (prev: PlannerState) => PlannerState) {
  memory = updater(memory);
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
    write(() => defaults);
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
