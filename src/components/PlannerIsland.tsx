"use client";

import { Gallery } from "@/components/Gallery";
import { TripPlanner } from "@/components/TripPlanner";
import { PlannerProvider } from "@/lib/planner-store";

/**
 * Only interactive planner surface that needs shared store:
 * Gallery (add place) + TripPlanner. Everything else stays server / separate islands.
 */
export function PlannerIsland() {
  return (
    <PlannerProvider>
      <Gallery />
      <TripPlanner />
    </PlannerProvider>
  );
}
