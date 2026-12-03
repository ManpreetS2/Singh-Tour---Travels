import { ServicesChoice } from "@/components/ServicesChoice";
import { ServicesPhoto } from "@/components/ServicesPhoto";
import { business } from "@/lib/business";

const HOW = [
  {
    title: "Tell us the trip",
    body: "Places, dates and travellers — in the planner below or by message.",
  },
  {
    title: "We reply with what we can arrange",
    body: "A quote for your dates in our Suzuki Ertiga, or an honest no if we cannot help.",
  },
  {
    title: "Travel with a driver",
    body: "Your driver takes the journey from Delhi.",
  },
] as const;

/**
 * Services — vehicle fact + journey choice + short how-it-works.
 * No fleet claims.
 */
export function Services() {
  return (
    <section id="services" className="s3" aria-labelledby="services-heading">
      <div className="s3-wrap">
        <p className="s3-eyebrow rv3">Services</p>
        <div className="s3-head">
          <h2 id="services-heading" className="s3-h2 rv3">
            Our {business.vehicle.name}.
          </h2>
          <p className="s3-lede rv3">
            {business.vehicle.summary} Choose places and dates; we confirm the
            journey with you.
          </p>
        </div>
      </div>

      <div className="s3-band">
        <ServicesPhoto />
        <div className="s3-wrap s3-panel-wrap">
          <ServicesChoice />
        </div>
      </div>

      <div className="s3-wrap s3-how-wrap">
        <p className="s3-eyebrow s3-how-eyebrow rv3">How it works</p>
        <ol className="s3-how rv3">
          {HOW.map((step, i) => (
            <li key={step.title}>
              <span className="s3-how-n" aria-hidden="true">
                {String(i + 1).padStart(2, "0")}
              </span>
              <h3>{step.title}</h3>
              <p>{step.body}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
