import { getImageProps } from "next/image";

const ALT =
  "Leh–Manali Highway winding through the mountains of Ladakh, India";

const MOBILE_SRC = "/images/v2/hero-road-mobile-828.jpg";
const DESKTOP_SRC = "/images/v2/hero-road-desktop-lcp.jpg";

/** Build a single _next/image URL at an exact width (for media-gated preload). */
function imageUrl(path: string, width: number, quality: number) {
  return `/_next/image?url=${encodeURIComponent(path)}&w=${width}&q=${quality}`;
}

/**
 * Art-directed LCP URLs.
 * Use srcSet + sizes so the browser picks ~828w on phones (not the 2x/1920
 * default that getImageProps assigns to `src` without sizes).
 */
export function getHeroImageUrls() {
  const common = { alt: ALT };

  const {
    props: { srcSet: desktopSrcSet },
  } = getImageProps({
    ...common,
    sizes: "(min-width: 768px) 60vw, 100vw",
    width: 1600,
    height: 1067,
    quality: 72,
    src: DESKTOP_SRC,
  });

  const {
    props: { srcSet: mobileSrcSet },
  } = getImageProps({
    ...common,
    sizes: "100vw",
    width: 828,
    height: 1104,
    quality: 60,
    src: MOBILE_SRC,
  });

  return {
    /** Exact preload targets — one URL per viewport, no srcset race. */
    mobilePreload: imageUrl(MOBILE_SRC, 828, 60),
    desktopPreload: imageUrl(DESKTOP_SRC, 1200, 72),
    mobileSrcSet,
    desktopSrcSet,
    mobileFallback: imageUrl(MOBILE_SRC, 828, 60),
    alt: ALT,
    credit: "Leh–Manali Highway, Ladakh · Vyacheslav Argenberg · CC BY 4.0",
    creditUrl:
      "https://commons.wikimedia.org/wiki/File:Leh-Manali_Highway,_Ladakh,_India.jpg",
  };
}
