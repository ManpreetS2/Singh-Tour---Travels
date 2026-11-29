import { business } from "@/lib/business";

/**
 * Compact Google reviews CTA — testimonials live in section 2 (#about).
 * No second rating display; count appears only inside the link label.
 */
export function Reviews() {
  return (
    <section
      id="reviews"
      className="reviews-cta"
      aria-labelledby="reviews-heading"
    >
      <div className="mx-auto max-w-6xl">
        <p className="font-label">Google reviews</p>
        <h2
          id="reviews-heading"
          className="font-display mt-2 max-w-[20ch] text-[clamp(1.5rem,3vw,2.25rem)] font-normal leading-tight text-balance text-forest"
        >
          What travellers say
        </h2>
        <p className="mt-2 max-w-[42ch] text-[15px] text-stone">
          Guest words from Google — read the full set on our listing.
        </p>
        <a
          href={business.googleMapsSearch}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-4 inline-flex min-h-11 items-center gap-1.5 text-[15px] font-medium text-forest underline decoration-forest/55 underline-offset-[3px]"
        >
          Read all {business.reviewCount} reviews on Google
          <span className="sr-only"> (opens in a new tab)</span>
          <svg
            className="h-4 w-4 shrink-0"
            aria-hidden
            viewBox="0 0 256 256"
            fill="currentColor"
          >
            <path d="M198,64V168a6,6,0,0,1-12,0V78.48L68.24,196.24a6,6,0,0,1-8.48-8.48L177.52,70H88a6,6,0,0,1,0-12H192A6,6,0,0,1,198,64Z" />
          </svg>
        </a>
      </div>
    </section>
  );
}
