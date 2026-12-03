import { MilestoneMark } from "@/components/icons/MilestoneMark";
import { ShirorekhaMark } from "@/components/icons/ShirorekhaMark";
import { FooterDisclosure } from "@/components/FooterDisclosure";
import { business, callUrl } from "@/lib/business";
import { photoCredits } from "@/lib/credits";

const NAV = [
  { href: "#about", label: "About" },
  { href: "#destinations", label: "Destinations" },
  { href: "#services", label: "Services" },
  { href: "#routes", label: "Routes" },
  { href: "#plan", label: "Plan your journey" },
  { href: "#reviews", label: "Reviews" },
  { href: "#contact", label: "Contact" },
] as const;

/**
 * Closing · Footer. Server component; only the two disclosures hydrate.
 * Continues the Contact band (forest-deep) with the bilingual ST lockup, a
 * road line that carries the verified Plus Code, quiet navigation, and the
 * legal register: photo credits & licences, privacy facts, copyright.
 */
export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="ft" aria-label="Site footer">
      <div className="cl-wrap">
        <div className="ft-road cl-rv" aria-hidden="true">
          <span className="ft-road-l">Tilak Nagar, Delhi</span>
          <span className="ft-road-line" />
          <span className="ft-road-r">{business.plusCode}</span>
        </div>

        <div className="ft-top">
          <div className="ft-brand">
            <a href="#top" className="ft-lockup" aria-label={`${business.name}, back to top`}>
              <MilestoneMark
                size={64}
                onDark
                title={`${business.name} logo`}
                className="ft-mark"
              />
              <span className="ft-lockup-txt">
                <span className="ft-name">{business.name}</span>
                <ShirorekhaMark inverted className="ft-hindi" />
              </span>
            </a>
            <p className="ft-blurb">
              A travel agency in Delhi. We arrange a private car with a driver
              for your trip from Tilak&nbsp;Nagar, any hour of the day.
            </p>
            <a href={callUrl()} className="ft-tel">
              <span className="sr-only">Call </span>
              {business.phoneDisplay}
            </a>
          </div>

          <nav className="ft-nav" aria-labelledby="ft-nav-h">
            <h2 id="ft-nav-h" className="ft-h">
              On this page
            </h2>
            <ul>
              {NAV.map((n) => (
                <li key={n.href}>
                  <a href={n.href} className="ft-link">
                    {n.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div className="ft-find">
            <h2 className="ft-h">Find us</h2>
            <address className="ft-addr">{business.address}</address>
            <p className="ft-meta">
              {business.hours} · Plus Code {business.plusCode}
            </p>
            <ul className="ft-find-links">
              <li>
                <a
                  href={business.googleMapsDirections}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="ft-link"
                >
                  Get directions
                  <span className="sr-only"> (opens Google Maps)</span>
                </a>
              </li>
              <li>
                <a
                  href={business.googleMapsSearch}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="ft-link"
                >
                  Google reviews
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="ft-legal">
          <FooterDisclosure
            id="credits"
            openFrom={1024}
            summary={
              <>
                <span>Photo credits &amp; licences</span>
                <span className="ft-disc-n">{photoCredits.length}</span>
              </>
            }
          >
            <p className="ft-fine">
              Every photograph here is a free-licence stand-in showing places
              people travel to, not our cars, drivers or premises.
              Destination photographs are cropped and resized from the
              originals.
            </p>
            <ul className="ft-credits">
              {photoCredits.map((c) => (
                <li key={`${c.place}|${c.author}`}>
                  <a
                    href={c.sourceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="ft-clink"
                  >
                    {c.place}
                    <span className="sr-only"> (source, opens in a new tab)</span>
                  </a>
                  <span className="ft-cby">
                    {" "}
                    by {c.author},{" "}
                    {c.licenseUrl ? (
                      <a
                        href={c.licenseUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="ft-clink"
                      >
                        {c.license}
                        <span className="sr-only"> (licence, opens in a new tab)</span>
                      </a>
                    ) : (
                      c.license
                    )}
                  </span>
                </li>
              ))}
            </ul>
          </FooterDisclosure>

          <FooterDisclosure
            id="privacy"
            openFrom={1024}
            summary={<span>Privacy at a glance</span>}
          >
            <ul className="ft-privacy">
              <li>
                This site’s pages use no cookies, analytics or advertising
                trackers.
              </li>
              <li>
                Choices you make in the trip planner stay in your browser’s
                session storage and are cleared when you close the tab.
              </li>
              <li>
                What you type into the enquiry form (name, phone, trip
                details) is sent only when you press send, and the form tells
                you whether it was delivered or only prepared.
              </li>
              <li>
                Links to Google Maps and Google reviews open Google’s own
                pages, which have their own privacy terms.
              </li>
            </ul>
          </FooterDisclosure>
        </div>

        <div className="ft-base">
          <p>
            © {year} {business.name}. Photographs remain the property of their
            authors under the licences above.
          </p>
          <p>
            Concept demo: a design preview of the new site. Photos show places
            people travel to, not our cars or drivers.
          </p>
          <a href="#top" className="ft-top-link">
            Back to top
            <svg aria-hidden viewBox="0 0 256 256" fill="currentColor" className="h-4 w-4">
              <path d="M205.66,117.66a8,8,0,0,1-11.32,0L136,59.31V216a8,8,0,0,1-16,0V59.31L61.66,117.66a8,8,0,0,1-11.32-11.32l72-72a8,8,0,0,1,11.32,0l72,72A8,8,0,0,1,205.66,117.66Z" />
            </svg>
          </a>
        </div>
      </div>
    </footer>
  );
}
