import { HERO_CREDIT } from "@/lib/hero-images";
import { places } from "@/lib/destinations";

/**
 * Single source for the footer's photo credits & licences.
 *
 * Nothing is typed per destination: the hero comes from HERO_CREDIT
 * (lib/hero-images.ts) and every destination from `places`
 * (lib/destinations.ts), so changing a photograph's credit/creditUrl/license
 * there updates the footer with no second edit. The Contact band reuses the
 * hero photo, so it shares HERO_CREDIT. The ONLY hand-kept entries are the
 * photographs with no data record, in FILE_CREDITS below (keyed by the path a
 * component references). scripts/test-credits.mjs fails when a photograph is
 * used in src/ without an entry, and on stale or duplicate entries.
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
  if (license === "CC0") {
    return "https://creativecommons.org/publicdomain/zero/1.0/";
  }
  if (license === "Pexels License") return "https://www.pexels.com/license/";
  // "Public domain" and any unknown label: shown as text; the source link
  // (the file page) carries the licence statement.
  return "";
}

/** Services section photo (`ServicesPhoto`). */
const PEXELS_HARSIL: PhotoCredit = {
  place: "Harsil winter road",
  author: "Hrishav Jha",
  license: "Pexels License",
  licenseUrl: "https://www.pexels.com/license/",
  sourceUrl:
    "https://www.pexels.com/photo/scenic-winter-road-through-harsil-uttarakhand-29855009/",
};

/** Amber Fort interlude (`WindowOpens`, a "Window opens" frame between planner and atlas). */
const COMMONS_AMBER: PhotoCredit = {
  place: "Amber Fort, Jaipur",
  author: "A.Savin",
  license: "Free Art License",
  licenseUrl: "https://artlibre.org/licence/lal/en/",
  sourceUrl: "https://commons.wikimedia.org/wiki/File:Jaipur_03-2016_02_Amber_Fort.jpg",
};

/**
 * Photographs that are not described by a data record, keyed by the path the
 * component references (relative to /images/). The credits test requires
 * every such path used in src/ to appear here.
 */
export const FILE_CREDITS: Record<string, PhotoCredit> = {
  "services/harsil-road": PEXELS_HARSIL,
  "v2/jaipur-amber-opt.jpg": COMMONS_AMBER,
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
    ...Object.values(FILE_CREDITS),
    ...places.map((p) => ({
      place: p.name,
      author: p.credit,
      license: p.license,
      licenseUrl: licenseUrl(p.license),
      sourceUrl: p.creditUrl,
    })),
  ];
  // One line per distinct source file, so a photo used twice is credited once
  // and two different photos by the same author are both kept.
  const seen = new Set<string>();
  return all.filter((c) => {
    const key = c.sourceUrl;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
})();
