"use client";

import Image from "next/image";

/**
 * Amber Fort interlude — static editorial frame.
 * Scroll-scrub expand removed: it competed with native scrolling near
 * Destinations / Routes without enough travel distance to feel intentional.
 */
export function WindowOpens() {
  return (
    <section className="window-opens" aria-labelledby="window-heading">
      <h2 id="window-heading" className="sr-only">
        Amber Fort, Jaipur
      </h2>
      <div className="window-opens-frame relative min-h-[min(58svh,520px)] overflow-hidden md:min-h-[min(64svh,600px)]">
        <Image
          src="/images/v2/jaipur-amber-opt.jpg"
          alt="Amber Fort, Jaipur, above Maota Lake"
          fill
          sizes="100vw"
          quality={72}
          className="object-cover object-[50%_40%]"
          priority={false}
        />
        {/* Soft forest veil so the Atlas section reads as one continuous beat */}
        <div
          className="pointer-events-none absolute inset-x-0 bottom-0 h-[42%] bg-[linear-gradient(to_bottom,transparent_0%,color-mix(in_srgb,var(--forest-deep)_55%,transparent)_45%,var(--forest-deep)_100%)]"
          aria-hidden
        />
        <div className="absolute inset-x-0 bottom-0 px-4 py-5 md:px-8 md:py-6">
          <p className="m-0 text-[13px] tracking-[0.04em] text-mist md:text-[14px]">
            Amber Fort, Jaipur · A.Savin · FAL
          </p>
        </div>
      </div>
    </section>
  );
}
