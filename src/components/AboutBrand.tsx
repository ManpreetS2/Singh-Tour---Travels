import { MilestoneMark } from "@/components/icons/MilestoneMark";
import { HindiNameMark } from "@/components/icons/HindiNameMark";
import { PhoneIcon } from "@/components/icons/PhoneIcon";
import { business } from "@/lib/business";
import { aboutQuotes, aboutReasons } from "@/lib/about";

/**
 * Section 2 — Brand & Trust (A2 + Manpreet refinements).
 * Server component: no client JS, no fetches before the hero.
 * Brand panel is a fixed-ratio placeholder for a future owned photo — never stock cars.
 */
export function AboutBrand() {
  return (
    <section
      id="about"
      className="s2 a2"
      aria-labelledby="about-h"
    >
      <div className="s2-bridge" aria-hidden="true">
        <span className="s2-road" />
      </div>

      <div className="s2-wrap">
        <div className="s2-intro">
          <figure
            className="s2-slot"
            aria-label={`${business.name} brand mark`}
          >
            <div className="s2-panel">
              <MilestoneMark size={88} showHindi className="s2-panel-mark" />
              <HindiNameMark className="s2-panel-hindi" fill="#F6F1E7" />
              <p className="s2-panel-name">{business.name}</p>
            </div>
          </figure>

          <div className="s2-copy">
            <p className="s2-eyebrow s2-rv">About {business.name}</p>
            <h2 id="about-h" className="s2-h2 s2-rv">
              <span className="whitespace-nowrap">From Tilak&nbsp;Nagar,</span>{" "}
              at any hour.
            </h2>
            <p className="s2-lede s2-rv">
              {business.name} is a travel agency in Delhi. We arrange a private
              car with a driver for your trip from Delhi.
            </p>

            <div className="s2-pull s2-rv">
              {aboutQuotes.map((q) => (
                <figure key={q.id} className="s2-quote">
                  <blockquote>
                    <p>“{q.text}”</p>
                  </blockquote>
                  <figcaption>
                    <b>{q.name}</b>, Google review
                  </figcaption>
                </figure>
              ))}
            </div>
          </div>
        </div>

        <div className="s2-why">
          <div className="s2-why-h s2-rv">
            <h3>Why travellers choose us</h3>
          </div>
          <ol className="s2-rows">
            {aboutReasons.map((row) => (
              <li key={row.id} className="s2-row s2-rv">
                <span className="s2-n" aria-hidden="true">
                  {row.id}
                </span>
                <h4>{row.title}</h4>
                <p className="s2-body">{row.body}</p>
                {"quote" in row && row.quote ? (
                  <p className="s2-row-quote">
                    “{row.quote}”
                    <cite>
                      — {row.quoteBy}, Google review
                    </cite>
                  </p>
                ) : null}
                {row.action ? (
                  <div className="s2-act">
                    <a
                      href={row.action.href}
                      className="s2-tlink"
                      {...(row.action.kind === "external"
                        ? {
                            target: "_blank",
                            rel: "noopener noreferrer",
                          }
                        : {})}
                    >
                      {row.action.kind === "call" ? <PhoneIcon /> : null}
                      {row.action.label}
                      {row.action.kind === "external" ? (
                        <span className="sr-only"> (opens Google Maps)</span>
                      ) : null}
                      {row.action.kind === "external" ||
                      row.action.kind === "anchor" ? (
                        <ArrowIcon />
                      ) : null}
                    </a>
                  </div>
                ) : null}
              </li>
            ))}
          </ol>

          <div className="s2-sign s2-rv">
            <HindiNameMark className="s2-sign-hindi" fill="#A9471F" />
          </div>
        </div>
      </div>
    </section>
  );
}

function ArrowIcon() {
  return (
    <svg
      className="h-4 w-4 shrink-0"
      aria-hidden
      viewBox="0 0 256 256"
      fill="currentColor"
    >
      <path d="M198,64V168a6,6,0,0,1-12,0V78.48L68.24,196.24a6,6,0,0,1-8.48-8.48L177.52,70H88a6,6,0,0,1,0-12H192A6,6,0,0,1,198,64Z" />
    </svg>
  );
}
