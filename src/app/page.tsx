import { Header } from "@/components/Header";
import { Hero } from "@/components/Hero";
import { AboutBrand } from "@/components/AboutBrand";
import { Services } from "@/components/Services";
import { PlannerIsland } from "@/components/PlannerIsland";
import { Reviews } from "@/components/Reviews";
import { Contact } from "@/components/Contact";
import { Footer } from "@/components/Footer";
import { MobileStickyBar } from "@/components/MobileStickyBar";
import { SectionRule } from "@/components/SectionRule";

/**
 * V5 owner revision composition.
 * Hero → About → Services → Destinations → Suggested journeys → Planner →
 * Reviews → Contact → Footer.
 */
export default function Home() {
  return (
    <>
      <Header />
      <main id="main" className="flex-1">
        <Hero />
        <AboutBrand />
        <Services />
        <SectionRule />
        <PlannerIsland />
        <SectionRule />
        <Reviews />
        <Contact />
      </main>
      <Footer />
      <MobileStickyBar />
    </>
  );
}
