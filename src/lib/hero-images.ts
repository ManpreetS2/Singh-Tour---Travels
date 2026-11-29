import { getImageProps } from "next/image";

const ALT = "Harmandir Sahib, Amritsar, glowing at night";

/** Single optimized URL per art-directed hero breakpoint (no srcset race). */
export function getHeroImageUrls() {
  const {
    props: { src: desktopSrc },
  } = getImageProps({
    alt: ALT,
    width: 1600,
    height: 1067,
    quality: 75,
    src: "/images/v2/hero-golden-temple-night-lcp.jpg",
  });

  const {
    props: { src: mobileSrc },
  } = getImageProps({
    alt: ALT,
    width: 828,
    height: 1104,
    quality: 75,
    src: "/images/v2/hero-mobile-828.jpg",
  });

  return { desktopSrc, mobileSrc, alt: ALT };
}
