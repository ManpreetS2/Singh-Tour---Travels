"use client";

/**
 * Amber Fort interlude — static editorial frame between Destinations and Atlas.
 * Scroll-scrub removed earlier. Image derivatives are dusk-graded AVIF/WebP
 * for mobile sharpness; caption matches footer credit wording.
 */
export function WindowOpens() {
  return (
    <section className="window-opens" aria-labelledby="window-heading">
      <h2 id="window-heading" className="sr-only">
        Amber Fort, Jaipur
      </h2>
      <div className="window-opens-frame relative min-h-[min(52svh,460px)] overflow-hidden md:min-h-[min(58svh,560px)]">
        <picture>
          <source
            media="(max-width: 639px)"
            type="image/avif"
            srcSet="/images/v2/jaipur-amber-mobile-828.avif"
          />
          <source
            media="(max-width: 639px)"
            type="image/webp"
            srcSet="/images/v2/jaipur-amber-mobile-828.webp"
          />
          <source
            type="image/avif"
            srcSet="/images/v2/jaipur-amber-1280.avif 1280w, /images/v2/jaipur-amber-1920.avif 1920w"
            sizes="100vw"
          />
          <source
            type="image/webp"
            srcSet="/images/v2/jaipur-amber-1280.webp 1280w, /images/v2/jaipur-amber-1920.webp 1920w"
            sizes="100vw"
          />
          <img
            src="/images/v2/jaipur-amber-1280.jpg"
            alt="Amber Fort, Jaipur, above Maota Lake"
            className="window-opens-img absolute inset-0 h-full w-full object-cover object-[50%_42%]"
            width={1280}
            height={800}
            decoding="async"
            loading="lazy"
          />
        </picture>
        <div
          className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_bottom,color-mix(in_srgb,var(--forest-deep)_12%,transparent)_0%,transparent_35%,color-mix(in_srgb,var(--forest-deep)_45%,transparent)_70%,var(--forest-deep)_100%)]"
          aria-hidden
        />
        <div className="absolute inset-x-0 bottom-0 px-4 py-5 md:px-8 md:py-6">
          <p className="m-0 text-[13px] tracking-[0.04em] text-mist md:text-[14px]">
            <a href="#credits" className="text-mist underline-offset-2 hover:underline">
              Photo: A.Savin, Free Art License
            </a>
            <span aria-hidden> · </span>
            Amber Fort, Jaipur
          </p>
        </div>
      </div>
    </section>
  );
}
