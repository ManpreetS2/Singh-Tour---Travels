import { ServicesChoice } from "@/components/ServicesChoice";
import { ServicesPhoto } from "@/components/ServicesPhoto";

const HOW = [
  {
    title: "Tell us the trip",
    body: "Places, dates and how many of you, in the planner below or on a call.",
  },
  {
    title: "Get a personalized quote",
    body: "We reply with a quote made for your trip.",
  },
  {
    title: "Travel with a driver",
    body: "A private car and its driver take you from Delhi.",
  },
] as const;

/**
 * Section 3 — Services (Direction B: landscape with service panel).
 * Server shell; choice form + deferred photo are the only client islands.
 */
export function Services() {
  return (
    <section
      id="services"
      className="s3"
      aria-labelledby="services-heading"
    >
      <div className="s3-wrap">
        <p className="s3-eyebrow rv3">Services</p>
        <div className="s3-head">
          <h2 id="services-heading" className="s3-h2 rv3">
            A car, a driver, and the road out of Delhi.
          </h2>
          <p className="s3-lede rv3">
            A private car with a driver, arranged around your plan. You choose
            the places and the dates; we come back with a personalized quote.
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
