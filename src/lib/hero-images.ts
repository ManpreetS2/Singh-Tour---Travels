/**
 * D1 Rohtang sunburst — static pre-encoded AVIF/WebP.
 * Preload imagesrcset/imagesizes MUST match the matching <source> byte-for-byte.
 * Media ranges do not overlap so each viewport downloads exactly once.
 */

export const HERO_ALT =
  "Sunrise over the Pir Panjal range near Rohtang Pass, Himachal Pradesh, with a switchback mountain road, a truck and people on the hillside in the foreground.";

export const HERO_CREDIT = {
  label: "Near Rohtang Pass, Himachal Pradesh",
  author: "Rajarshi Mitra",
  license: "CC BY 2.0",
  url: "https://commons.wikimedia.org/wiki/File:Radiant!_(8248298687).jpg",
  licenseUrl: "https://creativecommons.org/licenses/by/2.0/",
} as const;

/** Mobile ≤767 */
export const MOBILE_AVIF_SRCSET =
  "/hero/rohtang-sunburst-mob-480.avif 480w, /hero/rohtang-sunburst-mob-828.avif 828w";
export const MOBILE_WEBP_SRCSET =
  "/hero/rohtang-sunburst-mob-480.webp 480w, /hero/rohtang-sunburst-mob-828.webp 828w";
export const MOBILE_SIZES = "100vw";
export const MOBILE_MEDIA = "(max-width: 767px)";

/** Tablet portrait 768–1023 — intentional 3:4 crop */
export const TABLET_AVIF_SRCSET =
  "/hero/rohtang-sunburst-tab-820.avif 820w, /hero/rohtang-sunburst-tab-1024.avif 1024w";
export const TABLET_WEBP_SRCSET =
  "/hero/rohtang-sunburst-tab-820.webp 820w, /hero/rohtang-sunburst-tab-1024.webp 1024w";
export const TABLET_SIZES = "100vw";
export const TABLET_MEDIA = "(min-width: 768px) and (max-width: 1023px)";

/** Desktop ≥1024 */
export const DESKTOP_AVIF_SRCSET =
  "/hero/rohtang-sunburst-desk-1280.avif 1280w, /hero/rohtang-sunburst-desk-1920.avif 1920w";
export const DESKTOP_WEBP_SRCSET =
  "/hero/rohtang-sunburst-desk-1280.webp 1280w, /hero/rohtang-sunburst-desk-1920.webp 1920w";
export const DESKTOP_SIZES = "100vw";
export const DESKTOP_MEDIA = "(min-width: 1024px)";

export const HERO_FALLBACK = "/hero/rohtang-sunburst-desk-1280.webp";
