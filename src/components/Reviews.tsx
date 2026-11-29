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
          className="font-display mt-2 max-w-[18ch] text-[clamp(1.5rem,3vw,2.25rem)] font-normal leading-tight text-forest"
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
          className="link-underline mt-4 inline-flex min-h-11 items-center text-[15px] font-medium text-forest"
        >
          Read all {business.reviewCount} reviews on Google
        </a>
      </div>
    </section>
  );
}
