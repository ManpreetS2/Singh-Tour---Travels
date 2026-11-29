"use client";

import { useEffect, useRef } from "react";

const ALT =
  "Winter road through Harsil, Uttarakhand, with a Hindi and English road sign for Uttarkashi, Harsil and Mukhba";

/**
 * Deferred Harsil landscape — sources stay on data-* until window load +
 * IntersectionObserver (rootMargin 200px). Prevents S3 from racing hero LCP.
 * No-JS: <noscript> picture with the 828 4:5 sources (not the 1920 WebP).
 */
export function ServicesPhoto() {
  const figRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const fig = figRef.current;
    if (!fig) return;

    let io: IntersectionObserver | null = null;
    let cancelled = false;

    const hydrate = () => {
      if (cancelled) return;
      io = new IntersectionObserver(
        (entries) => {
          if (!entries.some((e) => e.isIntersecting)) return;
          io?.disconnect();
          io = null;
          const pic = fig.querySelector("picture.sb-photo-js");
          fig.querySelectorAll("source[data-srcset]").forEach((el) => {
            const s = el as HTMLSourceElement;
            s.srcset = s.dataset.srcset || "";
            s.removeAttribute("data-srcset");
          });
          const img = fig.querySelector(
            "img[data-src]",
          ) as HTMLImageElement | null;
          if (img?.dataset.src) {
            img.src = img.dataset.src;
            img.removeAttribute("data-src");
          }
          pic?.classList.add("is-ready");
        },
        { rootMargin: "200px 0px" },
      );
      io.observe(fig);
    };

    if (document.readyState === "complete") {
      hydrate();
    } else {
      window.addEventListener("load", hydrate, { once: true });
    }

    return () => {
      cancelled = true;
      window.removeEventListener("load", hydrate);
      io?.disconnect();
    };
  }, []);

  return (
    <figure ref={figRef} className="sb-photo">
      <picture className="sb-photo-js">
        <source
          media="(min-width: 768px)"
          type="image/avif"
          data-srcset="/images/services/harsil-road-21x9-1280.avif 1280w, /images/services/harsil-road-21x9-1920.avif 1920w"
          sizes="100vw"
        />
        <source
          media="(min-width: 768px)"
          type="image/webp"
          data-srcset="/images/services/harsil-road-21x9-1280.webp 1280w, /images/services/harsil-road-21x9-1920.webp 1920w"
          sizes="100vw"
        />
        <source
          type="image/avif"
          data-srcset="/images/services/harsil-road-4x5-480.avif 480w, /images/services/harsil-road-4x5-828.avif 828w"
          sizes="100vw"
        />
        <source
          type="image/webp"
          data-srcset="/images/services/harsil-road-4x5-480.webp 480w, /images/services/harsil-road-4x5-828.webp 828w"
          sizes="100vw"
        />
        <img
          alt={ALT}
          width={828}
          height={1035}
          decoding="async"
          data-src="/images/services/harsil-road-4x5-828.webp"
        />
      </picture>
      <noscript>
        <picture className="sb-photo-fallback">
          <source
            media="(min-width: 768px)"
            type="image/avif"
            srcSet="/images/services/harsil-road-21x9-1280.avif 1280w, /images/services/harsil-road-21x9-1920.avif 1920w"
            sizes="100vw"
          />
          <source
            media="(min-width: 768px)"
            type="image/webp"
            srcSet="/images/services/harsil-road-21x9-1280.webp 1280w, /images/services/harsil-road-21x9-1920.webp 1920w"
            sizes="100vw"
          />
          <source
            type="image/avif"
            srcSet="/images/services/harsil-road-4x5-480.avif 480w, /images/services/harsil-road-4x5-828.avif 828w"
            sizes="100vw"
          />
          <source
            type="image/webp"
            srcSet="/images/services/harsil-road-4x5-480.webp 480w, /images/services/harsil-road-4x5-828.webp 828w"
            sizes="100vw"
          />
          <img
            src="/images/services/harsil-road-4x5-828.webp"
            alt={ALT}
            width={828}
            height={1035}
          />
        </picture>
      </noscript>
    </figure>
  );
}
