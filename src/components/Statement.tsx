"use client";

import { useEffect, useRef } from "react";
import { business } from "@/lib/business";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";

const WORDS =
  "From West Delhi to the hills, the river towns and the old cities, at any hour.".split(
    " ",
  );

export function Statement() {
  const ref = useRef<HTMLParagraphElement>(null);
  const reduced = usePrefersReducedMotion();

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const spans = Array.from(el.querySelectorAll<HTMLElement>("[data-word]"));
    if (reduced) {
      spans.forEach((s) => {
        s.style.color = "var(--charcoal)";
      });
      return;
    }

    const onScroll = () => {
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight || 1;
      const progress = Math.min(
        1,
        Math.max(0, (vh * 0.75 - rect.top) / (rect.height + vh * 0.35)),
      );
      const n = Math.floor(progress * spans.length);
      spans.forEach((s, i) => {
        s.style.color = i < n ? "var(--charcoal)" : "var(--stone)";
      });
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [reduced]);

  return (
    <section
      id="services"
      className="bg-sand px-4 py-12 md:px-8 md:py-16"
      aria-label="Services"
    >
      <div className="mx-auto max-w-3xl">
        <p className="font-label mb-4 text-gold-deep">Services</p>
        <p
          ref={ref}
          className="font-display text-[clamp(1.5rem,3.5vw,2.75rem)] font-normal leading-snug text-stone"
        >
          {WORDS.map((w, i) => (
            <span key={`${w}-${i}`} data-word className="transition-colors duration-300">
              {w}
              {i < WORDS.length - 1 ? " " : ""}
            </span>
          ))}{" "}
          <a
            href={business.googleMapsSearch}
            target="_blank"
            rel="noopener noreferrer"
            className="link-underline text-forest"
          >
            {business.rating} on Google from {business.reviewCount} reviews.
          </a>
        </p>
      </div>
    </section>
  );
}
