import { ShirorekhaMark } from "@/components/icons/ShirorekhaMark";
import { business } from "@/lib/business";
import { places } from "@/lib/destinations";

export function Footer() {
  const credits = [
    {
      place: "Leh–Manali Highway (hero)",
      credit: "Vyacheslav Argenberg",
      license: "CC BY 4.0",
      url: "https://commons.wikimedia.org/wiki/File:Leh-Manali_Highway,_Ladakh,_India.jpg",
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
    <footer className="bg-forest px-4 py-16 text-mist md:px-8 md:py-20">
      <div className="mx-auto max-w-6xl">
        <ShirorekhaMark inverted />
        <p className="mt-6 max-w-md text-[15px] leading-relaxed">
          {business.address}
        </p>
        <p className="mt-2 text-[15px]">{business.hours}</p>

        <details className="mt-12 border-t border-garden pt-8">
          <summary className="font-label cursor-pointer text-gold-light">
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
                </a>
              </li>
            ))}
          </ul>
          <p className="mt-6 text-[13px]">
            Photos show destinations, not our vehicles or staff.
          </p>
        </details>

        <p className="mt-10 text-[13px] text-mist/80">
          Concept demo for {business.name}. Example routes are illustrative.
        </p>
      </div>
    </footer>
  );
}
