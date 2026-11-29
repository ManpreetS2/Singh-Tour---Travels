"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";
import { useMediaQuery } from "@/hooks/useMediaQuery";

/**
 * Amber Fort interlude.
 * Mobile: single viewport frame (no 200vh dead scroll) — image shown fully open.
 * Desktop: ≤100svh scrub expand when motion is allowed.
 */
export function WindowOpens() {
  const trackRef = useRef<HTMLDivElement>(null);
  const [scrollProgress, setScrollProgress] = useState(0);
  const reduced = usePrefersReducedMotion();
  const isDesktop = useMediaQuery("(min-width: 768px)");
  const scrub = isDesktop && !reduced;
  const progress = scrub ? scrollProgress : 1;

  useEffect(() => {
    if (!scrub) return;
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const el = trackRef.current;
        if (!el) return;
        const total = el.offsetHeight - window.innerHeight;
        const scrolled = -el.getBoundingClientRect().top;
        const p = Math.min(1, Math.max(0, scrolled / Math.max(1, total)));
        setScrollProgress(p);
      });
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
    };
  }, [scrub]);

  const insetX = 8 * (1 - progress);
  const insetY = 10 * (1 - progress);
  const radius = 4 * (1 - progress);

  return (
    <section
      className="relative"
      aria-labelledby="window-heading"
      ref={trackRef}
      style={scrub ? { height: "100svh" } : undefined}
    >
      <div
        className={
          scrub
            ? "sticky top-[var(--header-h)] h-[calc(100svh-var(--header-h))]"
            : "relative"
        }
      >
        <h2 id="window-heading" className="sr-only">
          Amber Fort, Jaipur
        </h2>
        <div
          className="relative min-h-[70svh] overflow-hidden md:min-h-[min(70svh,640px)]"
          style={{
            height: scrub ? "100%" : undefined,
            clipPath: scrub
              ? `inset(${insetY * 0.35}% ${insetX * 0.3}% round ${radius}px)`
              : undefined,
          }}
        >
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
            <p className="text-[14px] text-mist md:text-[15px]">
              Amber Fort, Jaipur · A.Savin · FAL
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
