"use client";

import dynamic from "next/dynamic";

/** Below-fold sections after Destinations — suggested journeys only (no Amber interlude / SVG atlas). */
const SuggestedJourneys = dynamic(
  () =>
    import("@/components/SuggestedJourneys").then((m) => ({
      default: m.SuggestedJourneys,
    })),
  {
    ssr: true,
    loading: () => <div className="min-h-[40svh] bg-ivory" aria-hidden />,
  },
);

export function BelowFold() {
  return <SuggestedJourneys />;
}
