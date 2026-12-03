import { business } from "@/lib/business";

const THEME_LABELS: Record<(typeof business.reviewThemes)[number], string> = {
  "comfortable journey": "Comfortable journey",
  punctuality: "Punctuality",
  "clean car": "Clean car",
  "stress-free trip": "Stress-free trip",
};

/**
 * Closing · Reviews. Server component, no client JS.
 *
 * Guest testimonials already live in Brand & Trust (#about) and the rating is
 * already shown in the hero, so this section repeats neither. It carries only
 * the review themes Google lists and sends people to the full, authentic set
 * on the Google listing. The review count appears once, in the link label.
 */
export function Reviews() {
  return (
    <section id="reviews" className="rv" aria-labelledby="reviews-heading">
      <div className="cl-wrap rv-grid">
        <div className="rv-head">
          <p className="rv-eyebrow cl-rv">Google reviews</p>
          <h2 id="reviews-heading" className="rv-h2 cl-rv">
            Read what guests wrote.
          </h2>
          <p className="rv-lede cl-rv">
            A few of their words appear earlier on this page. The full set
            lives on our Google listing, exactly as each guest wrote it.
          </p>
        </div>

        <div className="rv-themes-wrap">
          <p className="rv-themes-label cl-rv" id="rv-themes-label">
            Themes in the reviews
          </p>
          <ol className="rv-themes" aria-labelledby="rv-themes-label">
            {business.reviewThemes.map((t, i) => (
              <li key={t} className="rv-theme">
                <span className="rv-theme-n" aria-hidden="true">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span className="rv-theme-t">{THEME_LABELS[t]}</span>
              </li>
            ))}
          </ol>
        </div>

        <div className="rv-foot cl-rv">
          <a
            href={business.googleMapsSearch}
            target="_blank"
            rel="noopener noreferrer"
            className="rv-btn btn-press"
          >
            Read all {business.reviewCount} reviews on Google
            <span className="sr-only"> (opens in a new tab)</span>
            <ArrowIcon />
          </a>
          <p className="rv-note">
            Review count as listed on Google; live figures may differ.
          </p>
        </div>
      </div>
    </section>
  );
}

function ArrowIcon() {
  return (
    <svg
      className="h-4 w-4 shrink-0"
      aria-hidden
      viewBox="0 0 256 256"
      fill="currentColor"
    >
      <path d="M198,64V168a6,6,0,0,1-12,0V78.48L68.24,196.24a6,6,0,0,1-8.48-8.48L177.52,70H88a6,6,0,0,1,0-12H192A6,6,0,0,1,198,64Z" />
    </svg>
  );
}
