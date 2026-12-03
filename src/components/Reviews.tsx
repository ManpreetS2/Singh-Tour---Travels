import { business, reviews } from "@/lib/business";

/**
 * Authentic Google review excerpts — not theme labels.
 * Quotes are unique to this section (About shows only the first as a sample).
 */
export function Reviews() {
  const items = reviews.slice(0, 5);

  return (
    <section id="reviews" className="rv rv-v5" aria-labelledby="reviews-heading">
      <div className="cl-wrap rv-grid">
        <div className="rv-head">
          <p className="rv-eyebrow cl-rv">Google reviews</p>
          <h2 id="reviews-heading" className="rv-h2 cl-rv">
            What guests wrote
          </h2>
          <p className="rv-lede cl-rv">
            A few recent reviews, quoted as they appear on Google.
          </p>
        </div>

        <ul className="rv-quotes">
          {items.map((r) => (
            <li key={r.id} className="rv-quote">
              <blockquote>
                <p>“{r.quote}”</p>
              </blockquote>
              <cite>
                {r.name}
                <span aria-hidden> · </span>
                Google review
              </cite>
            </li>
          ))}
        </ul>

        <div className="rv-foot cl-rv">
          <a
            href={business.googleMapsSearch}
            target="_blank"
            rel="noopener noreferrer"
            className="rv-btn btn-press"
          >
            Read all Google reviews
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
        </div>
      </div>
    </section>
  );
}
