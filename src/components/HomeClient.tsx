"use client";

import dynamic from "next/dynamic";
import type { ReactNode } from "react";
import { Header } from "@/components/Header";
import { Statement } from "@/components/Statement";
import { Gallery } from "@/components/Gallery";
import { TripPlanner } from "@/components/TripPlanner";
import { MobileStickyBar } from "@/components/MobileStickyBar";
import { SectionRule } from "@/components/SectionRule";
import { PlannerProvider } from "@/lib/planner-store";

const WindowOpens = dynamic(
  () =>
    import("@/components/WindowOpens").then((m) => ({ default: m.WindowOpens })),
  { ssr: true },
);

const RoutesMap = dynamic(
  () =>
    import("@/components/RoutesMap").then((m) => ({ default: m.RoutesMap })),
  { ssr: true },
);

/**
 * Client shell. `hero` is a server component passed from page.tsx so the
 * LCP path stays out of the client module graph (only DelhiClock is client).
 */
export function HomeClient({
  hero,
  children,
  afterMain,
}: {
  hero: ReactNode;
  children?: ReactNode;
  afterMain?: ReactNode;
}) {
  return (
    <PlannerProvider>
      <Header />
      <main id="main" className="flex-1">
        {hero}
        <SectionRule className="py-0" />
        <Statement />
        <SectionRule />
        <Gallery />
        <WindowOpens />
        <RoutesMap />
        <TripPlanner />
        <SectionRule />
        {children}
      </main>
      {afterMain}
      <MobileStickyBar />
    </PlannerProvider>
  );
}
