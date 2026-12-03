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
      <div className="relative min-h-[min(70svh,640px)] overflow-hidden">
        <Image
          src="/images/v2/jaipur-amber-opt.jpg"
          alt="Amber Fort, Jaipur, above Maota Lake"
          fill
          sizes="100vw"
          quality={72}
          className="object-cover object-[50%_40%]"
          priority={false}
        />
        <div className="absolute inset-x-0 bottom-0 bg-[color-mix(in_srgb,var(--forest-deep)_80%,transparent)] px-4 py-4 md:px-8">
          <p className="m-0 text-[14px] text-mist md:text-[15px]">
            Amber Fort, Jaipur · A.Savin · FAL
          </p>
        </div>
      </div>
    </section>
  );
}
