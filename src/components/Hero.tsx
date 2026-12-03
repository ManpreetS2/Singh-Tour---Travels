import { preload } from "react-dom";
import { business, callUrl, primaryContactHref } from "@/lib/business";
import {
  DESKTOP_AVIF_SRCSET,
  DESKTOP_MEDIA,
  DESKTOP_SIZES,
  DESKTOP_WEBP_SRCSET,
  HERO_ALT,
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
 * Full-bleed cinematic hero — simplified CTA stack, WhatsApp-first contact,
 * no 24-hour claims. Composition preserved; image derivatives regenerated.
 */
export function Hero() {
  preload(HERO_FALLBACK, {
    as: "image",
    type: "image/avif",
    imageSrcSet: MOBILE_AVIF_SRCSET,
    imageSizes: MOBILE_SIZES,
    media: MOBILE_MEDIA,
    fetchPriority: "high",
  });
  preload(HERO_FALLBACK, {
    as: "image",
    type: "image/avif",
    imageSrcSet: TABLET_AVIF_SRCSET,
    imageSizes: TABLET_SIZES,
    media: TABLET_MEDIA,
    fetchPriority: "high",
  });
  preload(HERO_FALLBACK, {
    as: "image",
    type: "image/avif",
    imageSrcSet: DESKTOP_AVIF_SRCSET,
    imageSizes: DESKTOP_SIZES,
    media: DESKTOP_MEDIA,
    fetchPriority: "high",
  });

  const primary = primaryContactHref(ENQUIRY);

  return (
    <section
      id="top"
      className="hero-d1 relative isolate min-h-[100vh] min-h-[100svh] overflow-clip bg-forest-deep text-ivory"
      aria-labelledby="hero-heading"
    >
      <div className="hero-pic absolute inset-0">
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
            className="hero-img absolute inset-0 h-full w-full object-cover object-[62%_50%] md:object-[55%_52%] lg:object-[58%_58%]"
            src={HERO_FALLBACK}
            width={1920}
            height={1200}
            alt={HERO_ALT}
            fetchPriority="high"
            loading="eager"
            decoding="sync"
          />
        </picture>
      </div>

      <div className="hero-scrim pointer-events-none absolute inset-0" aria-hidden />

      <div className="hero-inner relative z-[2] flex min-h-[100svh] flex-col justify-end px-[max(var(--page-g,1.5rem),env(safe-area-inset-left))] pb-10 pt-[calc(var(--header-h)+env(safe-area-inset-top)+0.75rem)] pr-[max(var(--page-g,1.5rem),env(safe-area-inset-right))] lg:pb-14">
        <p className="hero-a eyebrow mb-3.5 text-[clamp(0.8125rem,0.79rem+0.1vw,0.875rem)] font-medium tracking-[0.02em] text-gold-light">
          Private travel from Tilak Nagar, Delhi
        </p>

        <h1
          id="hero-heading"
          className="max-w-[14ch] font-display text-[clamp(2.5rem,1.9rem+2.6vw,4.75rem)] font-[380] leading-[1.02] tracking-[0]"
          style={{ fontStretch: "110%" }}
        >
          {business.name}
        </h1>

        <p className="hero-a support mt-4 max-w-[36ch] text-[clamp(1.0625rem,1rem+0.25vw,1.25rem)] leading-[1.45]">
          A private {business.vehicle.name} with a driver for journeys from
          Delhi.
        </p>

        <div className="hero-a ctas mt-7 flex flex-col gap-3 min-[480px]:flex-row min-[480px]:flex-wrap">
          <a
            href="#plan"
            className="btn-press inline-flex min-h-[52px] w-full items-center justify-center rounded-full bg-ivory px-[22px] text-[16px] font-medium text-forest min-[480px]:w-auto"
          >
            Plan your journey
          </a>
          <a
            href={primary.href}
            {...(primary.kind === "whatsapp"
              ? { target: "_blank", rel: "noopener noreferrer" }
              : {})}
            className="btn-press inline-flex min-h-[52px] w-full items-center justify-center rounded-full border-[1.5px] border-ivory/70 px-[22px] text-[16px] font-medium text-ivory min-[480px]:w-auto"
          >
            {primary.label}
            {primary.kind === "whatsapp" ? (
              <span className="sr-only"> (opens in a new tab)</span>
            ) : null}
          </a>
        </div>

        <p className="hero-demo mt-6 flex flex-wrap items-center gap-x-3 gap-y-1 text-[12px] text-ivory/90">
          <span className="demo-pill inline-flex items-center rounded-full border border-ivory/45 px-2.5 py-1.5 text-[12px] font-medium text-ivory">
            Concept demo
          </span>
          <a
            href="#credits"
            className="hero-photo-credit inline-flex min-h-11 items-center underline decoration-ivory/45 underline-offset-2"
          >
            Photo credit
          </a>
          <a
            href={callUrl()}
            className="inline-flex min-h-11 items-center text-ivory/85 underline decoration-ivory/35 underline-offset-2"
          >
            Or call {business.phoneDisplay}
          </a>
        </p>
      </div>
    </section>
  );
}
