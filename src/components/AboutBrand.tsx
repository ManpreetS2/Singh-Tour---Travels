import { business } from "@/lib/business";
import { aboutPoints } from "@/lib/about";

/**
 * Compact business introduction + trust — replaces oversized brand panel
 * and numbered ledger. Review quotes live only in #reviews.
 */
export function AboutBrand() {
  return (
    <section id="about" className="s2 a2 about-v5" aria-labelledby="about-h">
      <div className="s2-wrap about-v5-wrap">
        <p className="s2-eyebrow">About {business.name}</p>
        <div className="about-v5-head">
          <h2 id="about-h" className="s2-h2 about-v5-h2">
            Private journeys from Delhi.
          </h2>
          <p className="s2-lede about-v5-lede">
            {business.name} arranges private travel from Tilak Nagar with our{" "}
            {business.vehicle.name}. Tell us where you want to go — we reply with
            what we can arrange.
          </p>
        </div>

        <ul className="about-v5-points">
          {aboutPoints.map((p) => (
            <li key={p.id}>
              <h3>{p.title}</h3>
              <p>{p.body}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
