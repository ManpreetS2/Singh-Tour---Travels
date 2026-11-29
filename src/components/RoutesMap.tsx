"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { NorthMapSvg, type RoutePathId } from "@/components/NorthMapSvg";
import { routes } from "@/lib/destinations";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";
import { cn } from "@/lib/utils";

const ROUTE_IDS = routes.map((r) => r.id) as RoutePathId[];

/**
 * Single DOM tree (no duplicated chapters for SR).
 * Portrait ≥600px: CSS sticky map ≤45svh on a column that spans the chapters.
 * Landscape / short: inline map + chapters (legible labels, no tiny SVG).
 * GSAP loaded only on desktop via dynamic import — never on mobile.
 */
export function RoutesMap() {
  const sectionRef = useRef<HTMLElement>(null);
  const [active, setActive] = useState<RoutePathId>("triangle");
  const reduced = usePrefersReducedMotion();

  // Chapter activation — IntersectionObserver only (no GSAP on mobile)
  useEffect(() => {
    const root = sectionRef.current;
    if (!root) return;
    const chapters = Array.from(
      root.querySelectorAll<HTMLElement>("[data-chapter]"),
    );
    if (!chapters.length) return;

    const io = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (visible) {
          const id = visible.target.getAttribute(
            "data-chapter",
          ) as RoutePathId | null;
          if (id && ROUTE_IDS.includes(id)) setActive(id);
        }
      },
      { root: null, threshold: [0.35, 0.55, 0.7], rootMargin: "-35% 0px -30% 0px" },
    );
    chapters.forEach((c) => io.observe(c));
    return () => io.disconnect();
  }, []);

  // Desktop-only GSAP — gated by matchMedia so the chunk never loads on phones
  useEffect(() => {
    if (reduced) return;
    if (typeof window === "undefined") return;
    const mq = window.matchMedia(
      "(min-width: 1024px) and (prefers-reduced-motion: no-preference)",
    );
    if (!mq.matches) return;

    let cancelled = false;
    let ctx: { revert: () => void } | undefined;

    (async () => {
      const gsap = (await import("gsap")).default;
      const { ScrollTrigger } = await import("gsap/ScrollTrigger");
      if (cancelled) return;
      gsap.registerPlugin(ScrollTrigger);

      ctx = gsap.context(() => {
        ROUTE_IDS.forEach((id) => {
          const path = document.querySelector<SVGPathElement>(
            `#routes-map [data-route="${id}"]`,
          );
          const chapter = document.querySelector<HTMLElement>(
            `#routes [data-chapter="${id}"]`,
          );
          if (!path || !chapter) return;

          gsap.set(path, { strokeDasharray: 1, strokeDashoffset: 1 });

          ScrollTrigger.create({
            trigger: chapter,
            start: "top 70%",
            end: "bottom 40%",
            scrub: 0.6,
            onEnter: () => setActive(id),
            onEnterBack: () => setActive(id),
            onUpdate: (self) => {
              gsap.set(path, {
                strokeDashoffset: 1 - self.progress,
                opacity: 0.25 + 0.75 * self.progress,
              });
            },
          });
        });
      }, sectionRef);
    })();

    return () => {
      cancelled = true;
      ctx?.revert();
    };
  }, [reduced]);

  const showArrival = active === "himalaya";

  return (
    <section
      id="routes"
      ref={sectionRef}
      className="bg-forest-deep text-ivory"
      aria-labelledby="routes-heading"
    >
      <div className="mx-auto max-w-6xl px-4 py-16 md:px-8 md:py-24">
        <p className="font-label text-gold-light">Example routes from Delhi</p>
        <h2
          id="routes-heading"
          className="font-display mt-3 max-w-[16ch] text-[30px] leading-tight text-ivory md:text-[48px]"
        >
          Roads north from Delhi
        </h2>
        <p className="mt-3 max-w-[42ch] text-mist">
          Illustrative corridors — not road geometry or packages. Confirm with
          us before you travel.
        </p>
      </div>

      {/*
        One tall parent: sticky map + chapters as siblings.
        Sticky works because the parent spans chapter scroll height.
      */}
      <div className="routes-pin-parent mx-auto max-w-6xl md:grid md:grid-cols-12 md:gap-10 md:px-8">
        <div
          className="map-sticky-frame overflow-hidden border-y border-garden/30 bg-forest-deep md:col-span-7 md:order-2 md:border md:border-garden/40"
          data-map-frame
        >
          <div
            id="routes-map"
            className="routes-map-inner mx-auto h-full max-h-[inherit] w-full max-w-md md:max-w-none"
          >
            <NorthMapSvg
              activeId={reduced ? null : active}
              staticAll={reduced}
              labelMinPx={11}
              className="max-h-[42svh] md:max-h-[min(70svh,720px)]"
            />
          </div>
        </div>

        <div className="px-4 pb-[calc(var(--bar-h)+2rem)] pt-8 md:col-span-5 md:order-1 md:px-0 md:pb-32">
          <ol className="space-y-16 md:space-y-[40vh]">
            {routes.map((route) => {
              // Reduced motion: all chapters full contrast (never leave them dimmed)
              const isActive = reduced || active === route.id;
              return (
                <li
                  key={route.id}
                  data-chapter={route.id}
                  className={cn(
                    "route-chapter transition-colors duration-300",
                    isActive ? "text-ivory" : "text-mist",
                  )}
                >
                  <h3
                    className={cn(
                      "font-display text-[26px] md:text-[32px]",
                      isActive ? "text-ivory" : "text-mist",
                    )}
                  >
                    {route.name}
                  </h3>
                  <p
                    className={cn(
                      "mt-2 font-label",
                      // ivory/mist on forest-deep — AA for small caps labels
                      isActive ? "text-ivory" : "text-mist",
                    )}
                  >
                    {route.places.join(" · ")}
                  </p>
                  <p
                    className={cn(
                      "mt-3 max-w-[34ch] text-mist",
                      !isActive && "opacity-90",
                    )}
                  >
                    {route.line}
                  </p>
                  <a
                    href="#plan"
                    className="link-underline mt-4 inline-flex min-h-11 items-center text-ivory"
                  >
                    Plan this route
                  </a>

                  {route.id === "himalaya" && (
                    <figure
                      className={cn(
                        "mt-8 overflow-hidden",
                        showArrival
                          ? "picture-develops is-developed"
                          : "picture-develops",
                      )}
                    >
                      <div className="relative aspect-[4/3]">
                        <Image
                          src="/images/v2/ladakh-pangong.jpg"
                          alt="Pangong Tso, Ladakh"
                          fill
                          sizes="(max-width: 768px) 100vw, 40vw"
                          className="object-cover"
                        />
                      </div>
                      <figcaption className="mt-2 py-2 text-[13px] text-mist">
                        <a
                          href="https://commons.wikimedia.org/wiki/File:Pangong_Tso_2.jpg"
                          target="_blank"
                          rel="noopener noreferrer"
                          className="link-underline inline-flex min-h-11 items-center"
                        >
                          Pangong Tso · KennyOMG · CC BY-SA 4.0
                        </a>
                      </figcaption>
                    </figure>
                  )}
                </li>
              );
            })}
          </ol>
        </div>
      </div>
    </section>
  );
}
