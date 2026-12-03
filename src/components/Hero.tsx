import { preload } from "react-dom";
import { business, callUrl } from "@/lib/business";
import { PhoneIcon } from "@/components/icons/PhoneIcon";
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

const HEADLINE_A = "Every journey,";
const HEADLINE_B = "made yours.";

/**
 * D1 Editorial band — full-bleed hero.
 * Preloads use the same imagesrcset/imagesizes/media as matching AVIF sources
 * so each viewport downloads the hero image exactly once.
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
            width={1280}
            height={800}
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
          Tilak Nagar, Delhi · {business.hours}
        </p>

        <h1
          id="hero-heading"
          className="font-display text-[clamp(2.5rem,1.9rem+2.6vw,5rem)] font-[380] leading-[1.02] tracking-[0] lg:text-[clamp(2.5rem,0.3rem+5.4vw,5.25rem)] lg:font-[360] lg:tracking-[0.005em]"
          style={{ fontStretch: "106%" }}
        >
          {/* Mobile/tablet: visible at first paint (no clip). Desktop: word rise. */}
          <span className="hero-line block pb-[0.06em] lg:inline lg:overflow-clip lg:pb-[0.06em]">
            <span className="hero-line-inner inline-block lg:[font-stretch:118%]">
              {HEADLINE_A}
            </span>
          </span>{" "}
          <span className="hero-line block pb-[0.06em] lg:inline lg:overflow-clip lg:pb-[0.06em]">
            <span className="hero-line-inner hero-line-inner-2 inline-block lg:[font-stretch:118%]">
              {HEADLINE_B}
            </span>
          </span>
        </h1>

        <div className="hero-band mt-5 border-t border-[color-mix(in_srgb,var(--gold-light)_50%,transparent)] pt-1 lg:mt-7 lg:grid lg:grid-cols-12 lg:items-center lg:gap-x-6 lg:pt-6">
          <p className="hero-a support max-w-[34ch] text-[clamp(1.125rem,1.05rem+0.3vw,1.3125rem)] leading-[1.45] lg:col-span-4 lg:m-0">
            A private car with a driver for trips from Delhi, available 24
            hours.
          </p>

          <div className="hero-a ctas mt-6 flex flex-col gap-3 min-[480px]:flex-row min-[480px]:flex-wrap lg:col-span-5 lg:mt-0 lg:justify-center">
            <a
              href="#plan"
              className="btn-press inline-flex min-h-[52px] w-full items-center justify-center rounded-full bg-ivory px-[22px] text-[16px] font-medium text-forest min-[480px]:w-auto lg:flex-none"
            >
              Plan your journey
            </a>
            <a
              href={callUrl()}
              className="btn-press inline-flex min-h-[52px] w-full items-center justify-center gap-2.5 rounded-full border-[1.5px] border-ivory/70 px-[22px] text-[16px] font-medium text-ivory min-[480px]:w-auto lg:flex-none"
            >
              <PhoneIcon />
              <span className="min-[480px]:hidden">
                <span aria-hidden="true">Call us</span>
                <span className="sr-only">{`Call us, ${business.phoneDisplay}`}</span>
              </span>
              <span className="hidden min-[480px]:inline">
                Call {business.phoneDisplay}
              </span>
            </a>
          </div>

          <div className="hero-a mt-4 lg:col-span-3 lg:mt-0 lg:justify-self-end">
            <a
              href={business.googleMapsSearch}
              rel="noopener noreferrer"
              target="_blank"
              className="inline-flex min-h-11 items-center gap-3 rounded-[10px] text-ivory"
            >
              <span
                className="font-display text-[40px] leading-none tracking-[-0.01em]"
                style={{ fontStretch: "110%", fontWeight: 360 }}
              >
                {business.rating}
                <span className="sr-only"> out of 5,</span>
              </span>
              <span className="grid gap-1.5">
                <Stars />
                <span className="text-[14px] font-medium underline decoration-ivory/45 underline-offset-[3px]">
                  {business.reviewCount} reviews on Google
                </span>
              </span>
            </a>
          </div>

          {/* Demo + credit on the band — demo stays visible in landscape */}
          <p className="hero-demo mt-5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[12px] text-ivory/90 lg:col-span-12 lg:mt-6">
            <span className="demo-pill inline-flex items-center rounded-full border border-ivory/45 px-2.5 py-1.5 text-[12px] font-medium text-ivory">
              Concept demo
            </span>
            <a
              href="#credits"
              className="hero-photo-credit inline-flex min-h-11 items-center underline decoration-ivory/45 underline-offset-2"
            >
              Photo credit
            </a>
          </p>
        </div>
      </div>

      <a
        href="#about"
        className="hero-scroll-indicator absolute bottom-6 left-1/2 z-[3] hidden min-h-11 min-w-11 -translate-x-1/2 flex-col items-center justify-center gap-2 text-ivory/80 lg:flex"
        aria-label="Scroll to About us"
      >
        <span className="hero-scroll-mouse block h-8 w-5 rounded-full border border-ivory/55">
          <span className="mx-auto mt-1.5 block h-1.5 w-1 rounded-full bg-ivory/80" />
        </span>
      </a>
    </section>
  );
}

function Stars() {
  return (
    <svg
      className="h-[19px] w-[104px] text-gold-light"
      viewBox="0 0 120 22"
      aria-hidden
      focusable="false"
    >
      <defs>
        <clipPath id="s46">
          <rect width="110.4" height="22" />
        </clipPath>
        <path
          id="st"
          d="M11 1.6l2.8 6 6.5.7-4.9 4.4 1.4 6.4L11 15.8l-5.8 3.3 1.4-6.4L1.7 8.3l6.5-.7z"
        />
      </defs>
      <g fill="none" stroke="currentColor" strokeWidth="1.2" opacity=".55">
        <use href="#st" />
        <use href="#st" x="24.5" />
        <use href="#st" x="49" />
        <use href="#st" x="73.5" />
        <use href="#st" x="98" />
      </g>
      <g clipPath="url(#s46)" fill="currentColor">
        <use href="#st" />
        <use href="#st" x="24.5" />
        <use href="#st" x="49" />
        <use href="#st" x="73.5" />
        <use href="#st" x="98" />
      </g>
    </svg>
  );
}
