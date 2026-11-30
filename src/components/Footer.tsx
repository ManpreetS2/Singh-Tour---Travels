import { ShirorekhaMark } from "@/components/icons/ShirorekhaMark";
import { business } from "@/lib/business";
import { HERO_CREDIT } from "@/lib/hero-images";
import { places } from "@/lib/destinations";

export function Footer() {
  const credits = [
    {
      place: HERO_CREDIT.label,
      credit: HERO_CREDIT.author,
      license: HERO_CREDIT.license,
      url: HERO_CREDIT.url,
    },
    ...places.map((p) => ({
      place: p.name,
      credit: p.credit,
      license: p.license,
      url: p.creditUrl,
    })),
  ];
  const seen = new Set<string>();
  const unique = credits.filter((c) => {
    const key = `${c.place}|${c.credit}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });

  return (
    <footer
      id="credits"
      className="bg-forest-deep px-4 py-12 text-mist md:px-8 md:py-16"
    >
      <div className="mx-auto max-w-6xl">
        <ShirorekhaMark inverted />
        <p className="mt-6 max-w-xl text-[14px] leading-relaxed">
          <b className="font-medium text-ivory">{business.name}</b>
          {" · "}
          {business.address}
          {" · "}
          {business.hours}
          {" · "}
          <a
            href={`tel:${business.phoneTel}`}
            className="text-gold-light underline underline-offset-2"
          >
            {business.phoneDisplay}
          </a>
        </p>

        <p className="mt-4 max-w-[72ch] text-[14px] leading-relaxed">
          Concept demo: a design preview of the new site. Photos show places
          people travel to, not our cars or drivers.
        </p>

        <p className="mt-4 max-w-[72ch] text-[14px] leading-relaxed">
          Hero photo: {HERO_CREDIT.label} · Photo{" "}
          <a
            href={HERO_CREDIT.url}
            target="_blank"
            rel="noopener noreferrer"
            className="text-gold-light underline underline-offset-2"
          >
            {HERO_CREDIT.author}
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
          ,{" "}
          <a
            href={HERO_CREDIT.licenseUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-gold-light underline underline-offset-2"
          >
            {HERO_CREDIT.license}
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
        </p>

        <p className="mt-3 max-w-[72ch] text-[14px] leading-relaxed">
          Section photo via Pexels: Harsil winter road —{" "}
          <a
            href="https://www.pexels.com/photo/scenic-winter-road-through-harsil-uttarakhand-29855009/"
            target="_blank"
            rel="noopener noreferrer"
            className="text-gold-light underline underline-offset-2"
          >
            Hrishav Jha
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
          ,{" "}
          <a
            href="https://www.pexels.com/license/"
            target="_blank"
            rel="noopener noreferrer"
            className="text-gold-light underline underline-offset-2"
          >
            Pexels License
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
        </p>

        <p className="mt-3 max-w-[72ch] text-[14px] leading-relaxed">
          Destination photos via Wikimedia Commons, cropped and resized:{" "}
          {places
            .filter((p) => p.role !== "secondary")
            .map((p, i, arr) => (
              <span key={p.id}>
                {p.name} by{" "}
                <a
                  href={p.creditUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-gold-light underline underline-offset-2"
                >
                  {p.credit}
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>{" "}
                ({p.license})
                {i < arr.length - 1 ? "; " : "."}
              </span>
            ))}
        </p>

        <details className="mt-10 border-t border-garden pt-8">
          <summary className="cursor-pointer text-[14px] font-medium text-gold-light">
            Photo credits ({unique.length})
          </summary>
          <ul className="mt-4 space-y-1 text-[13px] leading-relaxed">
            {unique.map((c) => (
              <li key={`${c.place}-${c.credit}`}>
                <a
                  href={c.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="link-underline inline-flex min-h-11 items-center py-1 text-mist"
                >
                  {c.place} — {c.credit} · {c.license}
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
              </li>
            ))}
          </ul>
        </details>
      </div>
    </footer>
  );
}
