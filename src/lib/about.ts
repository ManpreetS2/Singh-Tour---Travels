import { business } from "@/lib/business";

/** Compact trust points for the combined About section — no 24-hour claims. */
export const aboutPoints = [
  {
    id: "vehicle",
    title: business.vehicle.name,
    body: business.vehicle.summary,
  },
  {
    id: "delhi",
    title: "Based in Tilak Nagar, Delhi",
    body: "Private journeys arranged from Delhi. You choose places and dates; we reply with what we can arrange.",
  },
  {
    id: "contact",
    title: "Message us on WhatsApp",
    body: "WhatsApp is the best way to reach us (+91 98187 49172). Leave a message whenever it suits you — we reply when we can. Calling remains available as a secondary option.",
  },
] as const;
