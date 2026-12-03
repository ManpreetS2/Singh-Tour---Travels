"use client";

import dynamic from "next/dynamic";
import { Destinations } from "@/components/Destinations";
import { TripPlanner } from "@/components/TripPlanner";
import { PlannerProvider } from "@/lib/planner-store";

/**
 * Interactive planner surface + below-fold atlas.
 * BelowFold is imported here (client) so RoutesMap shares PlannerProvider —
 * do not pass it as Server Component children or context is lost on SSR.
 */
const BelowFold = dynamic(
  () =>
    import("@/components/BelowFold").then((m) => ({ default: m.BelowFold })),
  { ssr: true },
);

export function PlannerIsland() {
  return (
    <PlannerProvider>
      <Destinations />
      <TripPlanner />
      <BelowFold />
    </PlannerProvider>
  );
}
