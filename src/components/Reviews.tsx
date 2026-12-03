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
 * Guest testimonials already live in Brand & Trust (#about), so this section
 * never repeats a quote. It carries only what Google itself reports (rating,
 * count, review themes) and sends people to the full, authentic set on the
 * Google listing.
 */
export function Reviews() {
  return (
    <section id="reviews" className="rv" aria-labelledby="reviews-heading">
      <div className="cl-wrap">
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

        <div className="rv-body">
          <div className="rv-score cl-rv">
            <p className="rv-num">
              <span className="sr-only">Rated </span>
              {business.rating}
              <span className="rv-of">
                <span className="sr-only"> out of </span>
                <span aria-hidden="true">/ </span>5
                <span className="sr-only"> on Google</span>
              </span>
            </p>
            <Stars rating={business.rating} />
            <p className="rv-count">
              {business.reviewCount} reviews on Google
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
            Rating and count as listed on Google; live figures may differ.
          </p>
        </div>
      </div>
    </section>
  );
}

/** Five outlined stars with a gold fill clipped to the rating (e.g. 4.6/5). */
function Stars({ rating }: { rating: number }) {
  const fill = Math.max(0, Math.min(5, rating)) / 5;
  const star =
    "M11 1.6l2.8 6 6.5.7-4.9 4.4 1.4 6.4L11 15.8l-5.8 3.3 1.4-6.4L1.7 8.3l6.5-.7z";
  const row = (
    <>
      {[0, 1, 2, 3, 4].map((i) => (
        <path key={i} d={star} transform={`translate(${i * 24.5} 0)`} />
      ))}
    </>
  );
  return (
    <span className="rv-stars" aria-hidden="true">
      <svg viewBox="0 0 120 22" className="rv-stars-base" focusable="false">
        <g fill="none" stroke="currentColor" strokeWidth="1.1">
          {row}
        </g>
      </svg>
      <svg
        viewBox="0 0 120 22"
        className="rv-stars-fill"
        focusable="false"
        style={{ ["--rv-fill" as string]: `${(1 - fill) * 100}%` }}
      >
        <g fill="currentColor">{row}</g>
      </svg>
    </span>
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
