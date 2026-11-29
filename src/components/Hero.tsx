import { getImageProps } from "next/image";
import { DelhiClock } from "@/components/DelhiClock";

const CREDIT =
  "Harmandir Sahib, Amritsar · Marsmux · CC BY-SA 4.0" as const;
const HEADLINE = "North India, from Delhi.";
const ALT = "Harmandir Sahib, Amritsar, glowing at night";

/**
 * Server Hero — art-directed LCP via getImageProps + <picture>.
 * Critical: override getImageProps defaults with loading="eager" +
 * fetchPriority="high", and preload the mobile art-directed source so
 * Lighthouse does not flag lcp-lazy-loaded.
 */
export function Hero() {
  const common = { alt: ALT, sizes: "(max-width: 767px) 100vw, 60vw" };

  const {
    props: { srcSet: desktop },
  } = getImageProps({
    ...common,
    width: 1600,
    height: 1067,
    quality: 72,
    src: "/images/v2/hero-golden-temple-night-lcp.jpg",
  });

  const {
    props: { srcSet: mobile, src: mobileSrc, ...img },
  } = getImageProps({
    ...common,
    width: 828,
    height: 1104,
    quality: 70,
    src: "/images/v2/hero-mobile-828.jpg",
  });

  return (
    <section
      className="relative overflow-hidden bg-ivory"
      aria-labelledby="hero-heading"
    >
      {/* Preload mobile LCP candidate early (art-directed source). */}
      <link
        rel="preload"
        as="image"
        // React 19 maps these to imagesrcset / imagesizes
        imageSrcSet={mobile}
        imageSizes="100vw"
        media="(max-width: 767px)"
        fetchPriority="high"
      />

      <h1 id="hero-heading" className="sr-only">
        {HEADLINE}
      </h1>

      <div className="pt-[var(--header-h)] md:grid md:min-h-[calc(100svh-var(--header-h))] md:grid-cols-[minmax(0,42%)_minmax(0,58%)] lg:grid-cols-[minmax(0,40%)_minmax(0,60%)]">
        <div className="flex flex-col justify-center bg-ivory px-4 pb-4 pt-5 md:px-8 md:py-16 lg:px-12 xl:pl-16">
          <DelhiClock />
          <p
            aria-hidden="true"
            className="hero-display mt-3 max-w-[11ch] text-[clamp(2.35rem,9vw,2.85rem)] font-normal leading-[1.05] text-forest md:mt-5 md:text-[clamp(3.25rem,6.5vw,6rem)] md:leading-[1.02]"
          >
            {HEADLINE}
          </p>
          <p
            lang="hi"
            className="mt-2 text-[1.15rem] font-normal text-stone md:mt-4 md:text-[clamp(1.35rem,2.2vw,1.85rem)]"
          >
            दिल्ली से, आपके हिसाब से।
          </p>
          <p className="mt-5 hidden max-w-[32ch] text-[17px] leading-relaxed text-stone md:block">
            Planned around you, at any hour.
          </p>
          <div className="mt-4 flex flex-col items-start gap-3 md:mt-8">
            <a
              href="#plan"
              className="btn-press btn-forest inline-flex min-h-11 items-center rounded-sm bg-forest px-5 text-[15px] font-medium text-ivory md:min-h-12 md:px-7 md:text-[16px]"
            >
              Plan a journey
            </a>
            <p className="text-[13px] text-stone md:text-[15px]">
              <span className="md:hidden">No prices online · Concept demo</span>
              <span className="hidden md:inline">
                No prices online. Send an enquiry with your name and phone.
              </span>
            </p>
            <p className="hidden text-[12px] text-stone md:block">Concept demo</p>
          </div>
        </div>

        <figure className="relative left-1/2 h-[50svh] min-h-[300px] w-screen max-w-[100vw] -translate-x-1/2 md:left-auto md:h-auto md:min-h-full md:w-full md:max-w-none md:translate-x-0">
          <picture>
            <source media="(min-width: 768px)" srcSet={desktop} sizes="60vw" />
            <source media="(max-width: 767px)" srcSet={mobile} sizes="100vw" />
            <img
              {...img}
              src={mobileSrc}
              alt={ALT}
              // Must override getImageProps defaults (lazy) for LCP
              loading="eager"
              fetchPriority="high"
              decoding="async"
              className="absolute inset-0 h-full w-full object-cover object-[50%_40%] md:object-[48%_35%]"
              style={{
                ...img.style,
                position: "absolute",
                width: "100%",
                height: "100%",
              }}
            />
          </picture>
          <figcaption className="absolute inset-x-0 bottom-0 z-10 bg-[color-mix(in_srgb,var(--forest-deep)_80%,transparent)] px-4 py-2 text-[12px] text-mist md:inset-x-auto md:bottom-6 md:left-6 md:max-w-md md:px-3 md:text-[13px]">
            <a
              href="https://commons.wikimedia.org/wiki/File:Golden_Temple_nighttime.jpg"
              target="_blank"
              rel="noopener noreferrer"
              className="link-underline inline-flex min-h-11 items-center text-mist"
            >
              {CREDIT}
            </a>
          </figcaption>
        </figure>
      </div>
    </section>
  );
}
