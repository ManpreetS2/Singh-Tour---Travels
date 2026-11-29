import dynamic from "next/dynamic";
import { Header } from "@/components/Header";
import { Hero } from "@/components/Hero";
import { Statement } from "@/components/Statement";
import { PlannerIsland } from "@/components/PlannerIsland";
import { Reviews } from "@/components/Reviews";
import { Contact } from "@/components/Contact";
import { Footer } from "@/components/Footer";
import { MobileStickyBar } from "@/components/MobileStickyBar";
import { SectionRule } from "@/components/SectionRule";

/**
 * Server page composition.
 * Hydrated islands only: Header, Statement, PlannerIsland (Gallery+TripPlanner),
 * BelowFold (WindowOpens+RoutesMap), MobileStickyBar.
 * Hero / Reviews / Contact / Footer stay server components.
 */
const BelowFold = dynamic(
  () =>
    import("@/components/BelowFold").then((m) => ({ default: m.BelowFold })),
  { ssr: true },
);

export default function Home() {
  return (
    <>
      <Header />
      <main id="main" className="flex-1">
        <Hero />
        <SectionRule className="py-0" />
        <Statement />
        <SectionRule />
        <PlannerIsland />
        <BelowFold />
        <SectionRule />
        <Reviews />
        <SectionRule />
        <Contact />
      </main>
      <Footer />
      <MobileStickyBar />
    </>
  );
}
