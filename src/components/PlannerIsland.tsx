"use client";

import { Destinations } from "@/components/Destinations";
import { BelowFold } from "@/components/BelowFold";
import { TripPlanner } from "@/components/TripPlanner";
import { PlannerProvider } from "@/lib/planner-store";

/** Keep the route atlas under the shared planner context. */
export function PlannerIsland() {
  return (
    <PlannerProvider>
      <Destinations />
      <BelowFold />
      <TripPlanner />
    </PlannerProvider>
  );
}
