import { HERO_CREDIT } from "@/lib/hero-images";
import { places } from "@/lib/destinations";

/**
 * Single source for the footer's photo credits & licences.
 * Every photograph on the site is a free-licence stand-in (see CREDITS.md):
 * hero (Commons), services (Pexels) and the twelve destination places (Commons).
 */

export type PhotoCredit = {
  place: string;
  author: string;
  license: string;
  licenseUrl: string;
  sourceUrl: string;
};

/** Creative Commons deed URL from a label such as "CC BY-SA 4.0". */
export function licenseUrl(license: string): string {
  const m = /^CC BY(-SA)? (\d\.\d)$/.exec(license);
  if (m) {
    return `https://creativecommons.org/licenses/by${m[1] ? "-sa" : ""}/${m[2]}/`;
  }
  if (license === "Pexels License") return "https://www.pexels.com/license/";
  return "";
}

const PEXELS_HARSIL: PhotoCredit = {
  place: "Harsil winter road",
  author: "Hrishav Jha",
  license: "Pexels License",
  licenseUrl: "https://www.pexels.com/license/",
  sourceUrl:
    "https://www.pexels.com/photo/scenic-winter-road-through-harsil-uttarakhand-29855009/",
};

export const photoCredits: PhotoCredit[] = (() => {
  const all: PhotoCredit[] = [
    {
      place: HERO_CREDIT.label,
      author: HERO_CREDIT.author,
      license: HERO_CREDIT.license,
      licenseUrl: HERO_CREDIT.licenseUrl,
      sourceUrl: HERO_CREDIT.url,
    },
    PEXELS_HARSIL,
    ...places.map((p) => ({
      place: p.name,
      author: p.credit,
      license: p.license,
      licenseUrl: licenseUrl(p.license),
      sourceUrl: p.creditUrl,
    })),
  ];
  const seen = new Set<string>();
  return all.filter((c) => {
    const key = `${c.place}|${c.author}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
})();
