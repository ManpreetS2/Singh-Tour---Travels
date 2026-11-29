"use client";

import dynamic from "next/dynamic";

/** Below-fold scroll sections — separate chunks, not in the critical hero path. */
const WindowOpens = dynamic(
  () =>
    import("@/components/WindowOpens").then((m) => ({ default: m.WindowOpens })),
  {
    ssr: true,
    loading: () => (
      <div className="min-h-[70svh] bg-forest-deep" aria-hidden />
    ),
  },
);

const RoutesMap = dynamic(
  () =>
    import("@/components/RoutesMap").then((m) => ({ default: m.RoutesMap })),
  {
    ssr: true,
    loading: () => (
      <div className="min-h-[80svh] bg-forest-deep" aria-hidden />
    ),
  },
);

export function BelowFold() {
  return (
    <>
      <WindowOpens />
      <RoutesMap />
    </>
  );
}
