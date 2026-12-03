import { HindiNameMark } from "@/components/icons/HindiNameMark";
import { PhoneIcon } from "@/components/icons/PhoneIcon";
import { business, callUrl, smsUrl, whatsappUrl } from "@/lib/business";
import {
  DESKTOP_AVIF_SRCSET,
  DESKTOP_MEDIA,
  DESKTOP_SIZES,
  DESKTOP_WEBP_SRCSET,
  HERO_CREDIT,
  HERO_FALLBACK,
  MOBILE_AVIF_SRCSET,
  MOBILE_MEDIA,
  MOBILE_SIZES,
  MOBILE_WEBP_SRCSET,
  TABLET_AVIF_SRCSET,
  TABLET_MEDIA,
  TABLET_SIZES,
  TABLET_WEBP_SRCSET,
} from "@/lib/hero-images";

const ENQUIRY = `Hello ${business.name}, I'd like to enquire about a journey from Delhi.`;

/**
 * Closing · Contact. Server component, no client JS.
 *
 * The photograph is the D1 hero's sunrise again — same files and srcsets, so
 * the browser already holds them — as a bookend: the road that opened the page
 * ends at the door. It is decorative and sits behind a forest veil; no copy is
 * ever set on the raw photo. The ivory plaque echoes the ST milestone mark
 * (arched body, brick cap carrying the Hindi name, forest base).
 */
export function Contact() {
  const wa = whatsappUrl(ENQUIRY);

  return (
    <section id="contact" className="ct" aria-labelledby="contact-heading">
      <div className="ct-photo" aria-hidden="true">
        <picture>
          <source
            type="image/avif"
            media={MOBILE_MEDIA}
            srcSet={MOBILE_AVIF_SRCSET}
            sizes={MOBILE_SIZES}
          />
          <source
            type="image/webp"
            media={MOBILE_MEDIA}
            srcSet={MOBILE_WEBP_SRCSET}
            sizes={MOBILE_SIZES}
          />
          <source
            type="image/avif"
            media={TABLET_MEDIA}
            srcSet={TABLET_AVIF_SRCSET}
            sizes={TABLET_SIZES}
          />
          <source
            type="image/webp"
            media={TABLET_MEDIA}
            srcSet={TABLET_WEBP_SRCSET}
            sizes={TABLET_SIZES}
          />
          <source
            type="image/avif"
            media={DESKTOP_MEDIA}
            srcSet={DESKTOP_AVIF_SRCSET}
            sizes={DESKTOP_SIZES}
          />
          <source
            type="image/webp"
            media={DESKTOP_MEDIA}
            srcSet={DESKTOP_WEBP_SRCSET}
            sizes={DESKTOP_SIZES}
          />
          <img
            className="ct-img"
            src={HERO_FALLBACK}
            width={1280}
            height={800}
            alt=""
            loading="lazy"
            decoding="async"
          />
        </picture>
        <div className="ct-veil" />
      </div>

      <div className="cl-wrap ct-wrap">
        <div className="ct-copy">
          <p className="ct-eyebrow cl-rv">
            Contact · Tilak Nagar, Delhi · {business.hours}
          </p>
          <h2 id="contact-heading" className="ct-h2">
            <span className="ct-line">
              <span className="ct-line-in">Tell us where</span>
            </span>{" "}
            <span className="ct-line">
              <span className="ct-line-in ct-line-in-2">you’re going.</span>
            </span>
          </h2>
          <p className="ct-lede cl-rv">
            Call at any hour, or plan your journey first and we will come back
            with a quote made for your trip.
          </p>

          <a href={callUrl()} className="ct-call cl-rv">
            <span className="ct-call-ico" aria-hidden="true">
              <PhoneIcon />
            </span>
            <span className="ct-call-txt">
              <span className="ct-call-cap">Call, any hour</span>
              <span className="ct-call-num">
                <span className="sr-only">Call </span>
                {business.phoneDisplay}
              </span>
            </span>
          </a>

          <div className="ct-actions cl-rv">
            <a href="#plan" className="ct-pill ct-pill-solid btn-press">
              Plan your journey
            </a>
            <a href={smsUrl(ENQUIRY)} className="ct-link">
              Text us
            </a>
            {wa ? (
              <a
                href={wa}
                target="_blank"
                rel="noopener noreferrer"
                className="ct-link"
              >
                WhatsApp
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
            ) : null}
          </div>
        </div>

        <aside className="ct-stone" aria-labelledby="ct-stone-h">
          <div className="ct-stone-cap" aria-hidden="true">
            <HindiNameMark className="ct-stone-hindi" fill="#F6F1E7" />
          </div>
          <div className="ct-stone-body">
            <h3 id="ct-stone-h" className="ct-stone-name">
              {business.name}
            </h3>
            <p className="ct-stone-cat">{business.category} · Delhi</p>

            <address className="ct-stone-addr">{business.address}</address>

            <dl className="ct-stone-dl">
              <div>
                <dt>Plus Code</dt>
                <dd>{business.plusCode}</dd>
              </div>
              <div>
                <dt>Hours</dt>
                <dd>{business.hours}</dd>
              </div>
              <div>
                <dt>Phone</dt>
                <dd>
                  <a href={callUrl()} className="ct-stone-tel">
                    {business.phoneDisplay}
                  </a>
                </dd>
              </div>
            </dl>

            <a
              href={business.googleMapsDirections}
              target="_blank"
              rel="noopener noreferrer"
              className="ct-dir btn-press"
            >
              Get directions
              <span className="sr-only"> (opens Google Maps)</span>
              <ArrowIcon />
            </a>
          </div>
          <div className="ct-stone-base" aria-hidden="true" />
        </aside>
      </div>

      <a href="#credits" className="ct-credit">
        Photo credit
        <span className="sr-only">: {HERO_CREDIT.label}</span>
      </a>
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
