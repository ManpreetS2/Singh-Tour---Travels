import { config } from "@/lib/config";

/**
 * Business facts (owner-confirmed V5):
 * - One vehicle: Suzuki Ertiga
 * - Max travellers on the enquiry form: config.maxTravellers (6)
 * - WhatsApp-first contact; calls are secondary (not 24-hour)
 */

export const business = {
  name: "Singh Tour & Travels",
  nameHindi: "सिंह टूर & ट्रेवल्स",
  category: "Travel agency",
  address:
    "1457, TC Camp Tilaknagar, Raghubir Nagar, Tagore Garden Extension, Delhi 110027, India",
  addressShort: "Tagore Garden Extension, Delhi 110027",
  plusCode: "J4W4+P4",
  phoneDisplay: "+91 98187 49172",
  phoneTel: "+919818749172",
  /** Prefer WhatsApp; no published phone hours. */
  hours: "Message us on WhatsApp — we reply when we can",
  hoursNote:
    "We are not available for phone calls around the clock. Prefer WhatsApp.",
  vehicle: {
    name: "Suzuki Ertiga",
    summary: "We currently operate one Suzuki Ertiga for private journeys.",
    maxTravellers: config.maxTravellers,
  },
  whatsappDisplay: config.whatsappDisplay,
  // Listing figures — confirm before public promotion.
  rating: 4.6,
  reviewCount: 30,
  googleMapsSearch:
    "https://www.google.com/maps/search/?api=1&query=Singh+Tour+%26+Travels+Tagore+Garden+Delhi",
  googleMapsDirections:
    "https://www.google.com/maps/dir/?api=1&destination=J4W4%2BP4%20Delhi",
} as const;

/** Authentic Google review excerpts — quote verbatim, do not invent. */
export const reviews = [
  {
    id: "ravinder",
    name: "Ravinder Singh",
    quote:
      "Travelled from panipat and had amazing experience, sukhwant ji was very punctual and polite. It was a great trip",
  },
  {
    id: "gagan",
    name: "Gagan Grover",
    quote:
      "Had an amazing journey with singh tour and travels today. The driver was Professional and was just like a family. Thank you!",
  },
  {
    id: "megha",
    name: "Megha Nanda",
    quote:
      "Very good experience with Sonu bhaiya .his driving is very safe and he is very punctual",
  },
] as const;

export function callUrl() {
  return `tel:${business.phoneTel}`;
}

/**
 * Prefills a WhatsApp draft the customer can review and send themselves.
 * Opening the link does not confirm delivery.
 */
export function whatsappUrl(message: string): string | null {
  if (!config.whatsappEnabled) return null;
  return `https://wa.me/${config.whatsappE164}?text=${encodeURIComponent(message)}`;
}

export function smsUrl(message: string) {
  return `sms:${business.phoneTel}?body=${encodeURIComponent(message)}`;
}

export function primaryContactHref(message: string): {
  href: string;
  label: string;
  kind: "whatsapp" | "sms";
  external: boolean;
} {
  const wa = whatsappUrl(message);
  if (wa) {
    return {
      href: wa,
      label: "Message on WhatsApp",
      kind: "whatsapp",
      external: true,
    };
  }
  return {
    href: smsUrl(message),
    label: "Send a text message",
    kind: "sms",
    external: false,
  };
}
