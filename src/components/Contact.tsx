import { PhoneIcon } from "@/components/icons/PhoneIcon";
import {
  business,
  callUrl,
  primaryContactHref,
  smsUrl,
} from "@/lib/business";

const ENQUIRY = `Hello ${business.name}, I'd like to enquire about a journey from Delhi.`;

/**
 * Concise contact — WhatsApp-first when enabled, call secondary.
 * No 24-hour claims, no milestone plaque, no hero photo bookend.
 */
export function Contact() {
  const primary = primaryContactHref(ENQUIRY);

  return (
    <section id="contact" className="ct ct-v5" aria-labelledby="contact-heading">
      <div className="cl-wrap ct-wrap ct-v5-wrap">
        <div className="ct-copy">
          <p className="ct-eyebrow">Contact</p>
          <h2 id="contact-heading" className="ct-h2 ct-v5-h2">
            Get in touch
          </h2>
          <p className="ct-lede">
            Message us about your trip. We reply when we can — there is no
            expectation of an immediate response.
          </p>

          <div className="ct-actions ct-v5-actions">
            <a
              href={primary.href}
              {...(primary.kind === "whatsapp"
                ? { target: "_blank", rel: "noopener noreferrer" }
                : {})}
              className="ct-pill ct-pill-solid btn-press"
            >
              {primary.label}
              {primary.kind === "whatsapp" ? (
                <span className="sr-only"> (opens in a new tab)</span>
              ) : null}
            </a>
            <a href={callUrl()} className="ct-link">
              <PhoneIcon />
              Call {business.phoneDisplay}
            </a>
            {primary.kind === "whatsapp" ? (
              <a href={smsUrl(ENQUIRY)} className="ct-link">
                Or send a text
              </a>
            ) : null}
          </div>

          {business.whatsappPendingConfirmation ? (
            <p className="ct-note">
              WhatsApp will appear here once the owner confirms the number.
              Text and call remain available.
            </p>
          ) : null}
        </div>

        <aside className="ct-v5-aside" aria-labelledby="ct-aside-h">
          <h3 id="ct-aside-h">{business.name}</h3>
          <p>{business.category} · Delhi</p>
          <address>{business.address}</address>
          <p className="ct-v5-hours">{business.hours}</p>
          <a
            href={business.googleMapsDirections}
            target="_blank"
            rel="noopener noreferrer"
            className="ct-link"
          >
            Get directions
            <span className="sr-only"> (opens Google Maps)</span>
          </a>
        </aside>
      </div>
    </section>
  );
}
