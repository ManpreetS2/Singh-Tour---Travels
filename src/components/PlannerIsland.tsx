"use client";

import { Destinations } from "@/components/Destinations";
import { TripPlanner } from "@/components/TripPlanner";
import { PlannerProvider } from "@/lib/planner-store";

/**
 * Interactive planner surface: Destinations (S4 C3) + TripPlanner.
 */
export function PlannerIsland() {
  return (
    <PlannerProvider>
      <Destinations />
      <TripPlanner />
    </PlannerProvider>
  );
}
