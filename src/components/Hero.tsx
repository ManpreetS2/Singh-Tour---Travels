import { preload } from "react-dom";
import { DelhiClock } from "@/components/DelhiClock";
import { business, callUrl } from "@/lib/business";
import { getHeroImageUrls } from "@/lib/hero-images";

const HEADLINE = "Every journey, made yours.";

/**
 * Server Hero — art-directed LCP.
 * One preload URL per viewport; picture srcSet lets the browser pick width.
 */
export function Hero() {
  const {
    mobilePreload,
    desktopPreload,
    mobileSrcSet,
    desktopSrcSet,
    mobileFallback,
    alt,
    credit,
    creditUrl,
  } = getHeroImageUrls();

  preload(mobilePreload, {
    as: "image",
    media: "(max-width: 767px)",
    fetchPriority: "high",
  });
  preload(desktopPreload, {
    as: "image",
    media: "(min-width: 768px)",
    fetchPriority: "high",
  });

  return (
    <section
      className="relative overflow-hidden bg-ivory"
      aria-labelledby="hero-heading"
    >
      <h1 id="hero-heading" className="sr-only">
        {HEADLINE}
      </h1>

      <div className="pt-[var(--header-h)] md:grid md:min-h-[calc(100svh-var(--header-h))] md:grid-cols-[minmax(0,42%)_minmax(0,58%)] lg:grid-cols-[minmax(0,40%)_minmax(0,60%)]">
        <div className="flex flex-col justify-center bg-ivory px-4 pb-5 pt-5 md:px-8 md:py-16 lg:px-12 xl:pl-16">
          <DelhiClock />
          <p
            aria-hidden="true"
            className="hero-display hero-reveal mt-4 max-w-[14ch] text-[clamp(2.5rem,8.5vw,2.85rem)] font-medium leading-[1.05] tracking-[-0.025em] text-forest md:mt-6 md:text-[clamp(3.5rem,6vw,4.75rem)] md:leading-[1.02] md:tracking-[-0.03em]"
          >
            {HEADLINE}
          </p>
          <p
            lang="hi"
            className="hero-reveal hero-reveal-delay-1 mt-3 text-[clamp(1.2rem,3vw,1.45rem)] font-normal text-brick md:mt-4"
            style={{ fontFamily: "var(--font-yatra), ui-serif, system-ui" }}
          >
            {business.nameHindi}
          </p>
          <p className="hero-reveal hero-reveal-delay-2 mt-4 max-w-[36ch] text-[clamp(1.05rem,2vw,1.2rem)] leading-relaxed text-stone">
            Private car with a driver for trips from Tilak Nagar, Delhi — open
            24 hours.
          </p>
          <p className="hero-reveal hero-reveal-delay-2 mt-2 text-[14px] text-stone md:text-[15px]">
            {business.rating} on Google from {business.reviewCount} reviews · No
            prices online
          </p>
          <div className="hero-reveal hero-reveal-delay-3 mt-6 flex flex-col items-start gap-3 md:mt-8 md:flex-row md:items-center md:gap-4">
            <a
              href="#plan"
              className="btn-press btn-forest inline-flex min-h-12 items-center rounded-[10px] bg-forest px-6 text-[15px] font-medium text-ivory md:px-7 md:text-[16px]"
            >
              Plan a trip
            </a>
            <a
              href={callUrl()}
              className="link-underline hidden min-h-11 items-center text-[15px] font-medium text-forest md:inline-flex"
            >
              Call {business.phoneDisplay}
            </a>
          </div>
          <p className="mt-4 text-[12px] text-stone md:mt-5">Concept demo</p>
        </div>

        <figure className="hero-image-frame relative left-1/2 h-[50svh] min-h-[300px] w-screen max-w-[100vw] -translate-x-1/2 md:left-auto md:h-auto md:min-h-full md:w-full md:max-w-none md:translate-x-0">
          <picture>
            <source
              media="(min-width: 768px)"
              srcSet={desktopSrcSet}
              sizes="60vw"
            />
            <img
              src={mobileFallback}
              srcSet={mobileSrcSet}
              sizes="100vw"
              alt={alt}
              width={828}
              height={1104}
              loading="eager"
              fetchPriority="high"
              decoding="async"
              className="hero-image absolute inset-0 h-full w-full object-cover object-[50%_45%] md:object-[48%_40%]"
              style={{
                color: "transparent",
                position: "absolute",
                width: "100%",
                height: "100%",
              }}
            />
          </picture>
          <figcaption className="absolute inset-x-0 bottom-0 z-10 bg-[color-mix(in_srgb,var(--forest-deep)_78%,transparent)] px-4 py-2 text-[12px] text-mist md:inset-x-auto md:bottom-6 md:left-6 md:max-w-md md:px-3 md:text-[13px]">
            <a
              href={creditUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="link-underline inline-flex min-h-11 items-center text-mist"
            >
              {credit}
            </a>
          </figcaption>
        </figure>
      </div>
    </section>
  );
}
