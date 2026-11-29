import { HomeClient } from "@/components/HomeClient";
import { Hero } from "@/components/Hero";
import { Reviews } from "@/components/Reviews";
import { Contact } from "@/components/Contact";
import { Footer } from "@/components/Footer";
import { SectionRule } from "@/components/SectionRule";

/**
 * Server page — Hero / Reviews / Contact / Footer stay server components.
 * Planner state lives in HomeClient sessionStorage (no remount key).
 */
export default function Home() {
  return (
    <HomeClient hero={<Hero />} afterMain={<Footer />}>
      <Reviews />
      <SectionRule />
      <Contact />
    </HomeClient>
  );
}
