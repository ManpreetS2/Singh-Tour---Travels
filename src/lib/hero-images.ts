import { getImageProps } from "next/image";

const ALT =
  "Leh–Manali Highway winding through the mountains of Ladakh, India";

/** Single optimized URL per art-directed hero breakpoint (no srcset race). */
export function getHeroImageUrls() {
  const {
    props: { src: desktopSrc },
  } = getImageProps({
    alt: ALT,
    width: 1600,
    height: 1067,
    quality: 72,
    src: "/images/v2/hero-road-desktop-lcp.jpg",
  });

  const {
    props: { src: mobileSrc },
  } = getImageProps({
    alt: ALT,
    width: 828,
    height: 1104,
    quality: 70,
    src: "/images/v2/hero-road-mobile-828.jpg",
  });

  return {
    desktopSrc,
    mobileSrc,
    alt: ALT,
    credit: "Leh–Manali Highway, Ladakh · Vyacheslav Argenberg · CC BY 4.0",
    creditUrl:
      "https://commons.wikimedia.org/wiki/File:Leh-Manali_Highway,_Ladakh,_India.jpg",
  };
}
