import { business, callUrl } from "@/lib/business";

/**
 * Section 2 (Brand & Trust) copy.
 * H2 is provisional until the owner consents to naming drivers — change here only.
 */
export const ABOUT_H2 = "From Tilak Nagar, at any hour.";

/**
 * Pull quotes: verbatim review text with driver names trimmed via ellipsis.
 * Sources (business.ts reviews) — not shown on screen:
 * - Ravinder Singh: "Travelled from panipat… sukhwant ji was very punctual…"
 * - Megha Nanda: "Very good experience with Sonu bhaiya .his driving…"
 */
export const aboutQuotes = [
  {
    id: "ravinder",
    text: "…was very punctual and polite. It was a great trip",
    name: "Ravinder Singh",
  },
  {
    id: "megha",
    text: "…his driving is very safe and he is very punctual",
    name: "Megha Nanda",
  },
] as const;

/**
 * Why-choose rows. Evidence kept in comments/data only — no on-screen source columns.
 * 01 hours: business.hours · 03 address: business.address · 02 Gagan excerpt from reviews.
 */
export const aboutReasons = [
  {
    id: "01",
    title: "Any hour, one number",
    body: "We are open 24 hours. Call us directly on our own number, day or night.",
    action: {
      href: callUrl(),
      label: `Call ${business.phoneDisplay}`,
      kind: "call" as const,
    },
  },
  {
    id: "02",
    title: "The person at the wheel",
    body: "Punctual, polite, safe, professional: the words our guests use for the people who drive them.",
    // Verbatim sentence from Gagan Grover (business.ts) — no driver name.
    quote: "The driver was Professional and was just like a family.",
    quoteBy: "Gagan Grover",
    action: null,
  },
  {
    id: "03",
    title: "A local business",
    // Sole Tilak Nagar mention outside ABOUT_H2 — address for directions.
    body: "We are based in Tilak Nagar, Delhi, and you are welcome to find us at 1457, TC Camp, Tagore Garden Extension, Delhi 110027.",
    action: {
      href: business.googleMapsDirections,
      label: "Get directions",
      kind: "external" as const,
    },
  },
  {
    id: "04",
    title: "A quote made for your trip",
    body: "Tell us where you are going, when, and how many of you. We will come back with a personalized quote.",
    action: {
      href: "#plan",
      label: "Plan your journey",
      kind: "anchor" as const,
    },
  },
] as const;
