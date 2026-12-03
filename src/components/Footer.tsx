import { BrandMark } from "@/components/icons/BrandMark";
import { FooterDisclosure } from "@/components/FooterDisclosure";
import { business, callUrl, primaryContactHref } from "@/lib/business";
import { photoCredits } from "@/lib/credits";

const NAV = [
  { href: "#about", label: "About" },
  { href: "#services", label: "Services" },
  { href: "#destinations", label: "Destinations" },
  { href: "#routes", label: "Journeys" },
  { href: "#plan", label: "Plan your journey" },
  { href: "#reviews", label: "Reviews" },
  { href: "#contact", label: "Contact" },
] as const;

const ENQUIRY = `Hello ${business.name}, I'd like to enquire about a journey from Delhi.`;

/**
 * Compact footer — brand, nav, contact, collapsed credits/privacy.
 */
export function Footer() {
  const year = new Date().getFullYear();
  const primary = primaryContactHref(ENQUIRY);

  return (
    <footer className="ft" aria-label="Site footer">
      <div className="cl-wrap">
        <div className="ft-top">
          <div className="ft-brand">
            <a
              href="#top"
              className="ft-lockup"
              aria-label={`${business.name}, back to top`}
            >
              <BrandMark size={40} light title={`${business.name} logo`} />
              <span className="ft-lockup-txt">
                <span className="ft-name">{business.name}</span>
                <span className="ft-hindi-text">{business.nameHindi}</span>
              </span>
            </a>
            <p className="ft-blurb">{business.vehicle.summary}</p>
            <a
              href={primary.href}
              {...(primary.kind === "whatsapp"
                ? { target: "_blank", rel: "noopener noreferrer" }
                : {})}
              className="ft-tel"
            >
              {primary.label}
            </a>
            <a href={callUrl()} className="ft-tel">
              Call {business.phoneDisplay}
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
            <p className="ft-meta">{business.hours}</p>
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
              Each photograph is credited to its author and shown under the
              licence listed.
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
                        <span className="sr-only">
                          {" "}
                          (licence, opens in a new tab)
                        </span>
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
                The trip planner keeps your choices in your browser’s session
                storage. You can clear them from the planner.
              </li>
              <li>
                WhatsApp and SMS links open a draft for you to review — nothing
                is sent automatically.
              </li>
              <li>
                Links to Google Maps and Google reviews open Google’s own pages.
              </li>
            </ul>
          </FooterDisclosure>
        </div>

        <div className="ft-base">
          <p>
            © {year} {business.name}. Concept demo — not the live production
            site.
          </p>
          <a href="#top" className="ft-top-link">
            Back to top
          </a>
        </div>
      </div>
    </footer>
  );
}
