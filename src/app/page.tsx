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
 * Server page composition.
 * Hydrated islands: Header, ServicesChoice/Photo, PlannerIsland
 * (Destinations + TripPlanner + WindowOpens + Routes Atlas), MobileStickyBar.
 * Hero / AboutBrand / Services shell / Reviews / Contact / Footer stay server.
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
        <SectionRule />
        <Contact />
      </main>
      <Footer />
      <MobileStickyBar />
    </>
  );
}
