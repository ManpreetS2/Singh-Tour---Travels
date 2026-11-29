import { business } from "@/lib/business";

export type TripType =
  | "outstation"
  | "local"
  | "airport"
  | "pilgrimage"
  | "other";

export type VehiclePreference =
  | ""
  | "sedan"
  | "suv"
  | "tempo-traveller"
  | "no-preference";

export type InquiryPayload = {
  name: string;
  phone: string;
  email: string;
  pickup: string;
  destination: string;
  startDate: string;
  endDate: string;
  travellers: string;
  tripType: string;
  vehiclePreference: string;
  message: string;
  company?: string;
};

export type InquiryFieldErrors = Partial<Record<keyof InquiryPayload, string>>;

const MAX = {
  name: 80,
  phone: 24,
  email: 120,
  pickup: 120,
  destination: 200,
  // Flexible labels e.g. "September 2027 (flexible dates)" (~33); headroom for copy tweaks
  startDate: 64,
  endDate: 64,
  travellers: 8,
  tripType: 40,
  vehiclePreference: 40,
  message: 1000,
} as const;

/** India mobile: optional +91, then 10 digits starting 6–9. */
export function isValidIndiaPhone(raw: string): boolean {
  const digits = raw.replace(/[\s\-()]/g, "");
  if (/^\+91[6-9]\d{9}$/.test(digits)) return true;
  if (/^91[6-9]\d{9}$/.test(digits)) return true;
  if (/^[6-9]\d{9}$/.test(digits)) return true;
  return false;
}

export function sanitizeText(value: unknown, max: number): string {
  if (typeof value !== "string") return "";
  return value
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, max);
}

export function sanitizeMultiline(value: unknown, max: number): string {
  if (typeof value !== "string") return "";
  return value
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, "")
    .replace(/\r\n/g, "\n")
    .trim()
    .slice(0, max);
}

export function parseInquiryBody(raw: unknown): {
  data: InquiryPayload;
  errors: InquiryFieldErrors;
} {
  const body = (raw && typeof raw === "object" ? raw : {}) as Record<
    string,
    unknown
  >;

  const data: InquiryPayload = {
    name: sanitizeText(body.name, MAX.name),
    phone: sanitizeText(body.phone, MAX.phone),
    email: sanitizeText(body.email, MAX.email),
    pickup: sanitizeText(body.pickup, MAX.pickup) || "Delhi",
    destination: sanitizeText(body.destination, MAX.destination),
    startDate: sanitizeText(body.startDate, MAX.startDate),
    endDate: sanitizeText(body.endDate, MAX.endDate),
    travellers: sanitizeText(body.travellers, MAX.travellers),
    tripType: sanitizeText(body.tripType, MAX.tripType),
    vehiclePreference: sanitizeText(
      body.vehiclePreference,
      MAX.vehiclePreference,
    ),
    message: sanitizeMultiline(body.message, MAX.message),
    company: sanitizeText(body.company, 80),
  };

  const errors: InquiryFieldErrors = {};

  if (!data.name || data.name.length < 2) {
    errors.name = "Please enter your name.";
  }
  if (!data.phone || !isValidIndiaPhone(data.phone)) {
    errors.phone =
      "Please enter a valid Indian mobile number (10 digits, starting 6–9).";
  }
  if (data.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
    errors.email = "Please enter a valid email, or leave it blank.";
  }
  if (!data.destination) {
    errors.destination = "Please choose at least one destination.";
  }
  if (data.travellers && !/^\d{1,2}$/.test(data.travellers)) {
    errors.travellers = "Travellers should be a number.";
  }
  const n = Number(data.travellers || "0");
  if (data.travellers && (n < 1 || n > 40)) {
    errors.travellers = "Travellers should be between 1 and 40.";
  }

  return { data, errors };
}

export function formatDateEnIN(iso: string): string {
  if (!iso) return "?";
  // Pass through flexible month labels (e.g. "March 2027 (flexible dates)")
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return iso;
  const [y, m, d] = iso.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(dt);
}

const MONTH_NAMES = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
] as const;

/**
 * Next occurrence of a calendar month relative to `from`.
 * If the month has already started this year (month index &lt; current),
 * roll to next year. Same month stays this year (still flexible).
 */
export function nextOccurrenceYear(
  month: string,
  from: Date = new Date(),
): number {
  const idx = MONTH_NAMES.indexOf(month as (typeof MONTH_NAMES)[number]);
  if (idx < 0) return from.getFullYear();
  const year = from.getFullYear();
  return idx < from.getMonth() ? year + 1 : year;
}

/** e.g. "March 2027 (flexible dates)" — never a fake exact ISO day. */
export function flexibleMonthLabel(
  month: string,
  from: Date = new Date(),
): string {
  const year = nextOccurrenceYear(month, from);
  return `${month} ${year} (flexible dates)`;
}

/**
 * Resolve what to send as startDate:
 * - exact ISO date when the user picked one
 * - otherwise a flexible month label with next-occurrence year
 */
export function resolvePlannerStartDate(opts: {
  exactDate: string;
  month: string;
  from?: Date;
}): string {
  if (opts.exactDate && /^\d{4}-\d{2}-\d{2}$/.test(opts.exactDate)) {
    return opts.exactDate;
  }
  if (opts.month) return flexibleMonthLabel(opts.month, opts.from);
  return "";
}

export function formatDateDdMmYyyy(iso: string): string {
  if (!iso || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) return iso || "?";
  const [y, m, d] = iso.split("-");
  return `${d}/${m}/${y}`;
}

export function peopleLabel(count: number): string {
  return count === 1 ? "1 person" : `${count} people`;
}

export function formatInquiryMessage(data: InquiryPayload): string {
  const start = formatDateEnIN(data.startDate);
  const end = data.endDate ? formatDateEnIN(data.endDate) : "";
  const dates = end && end !== start ? `${start} to ${end}` : start;
  const lines = [
    `Enquiry — ${business.name}`,
    `Name: ${data.name}`,
    `Phone: ${data.phone}`,
    data.email ? `Email: ${data.email}` : "",
    `Pickup: ${data.pickup || "Delhi"}`,
    data.destination ? `To: ${data.destination}` : "",
    `When: ${dates || "?"}`,
    `Travellers: ${data.travellers || "?"}`,
    data.tripType ? `Trip type: ${data.tripType}` : "",
    data.vehiclePreference
      ? `Vehicle preference: ${data.vehiclePreference}`
      : "",
  ].filter(Boolean);
  if (data.message) lines.push(`Note: ${data.message}`);
  return lines.join("\n");
}

export function formatTelegramHtml(data: InquiryPayload): string {
  const esc = (s: string) =>
    s
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");

  return [
    `<b>New enquiry — ${esc(business.name)}</b>`,
    `<b>Name:</b> ${esc(data.name)}`,
    `<b>Phone:</b> ${esc(data.phone)}`,
    data.email ? `<b>Email:</b> ${esc(data.email)}` : "",
    `<b>Pickup:</b> ${esc(data.pickup || "Delhi")}`,
    data.destination
      ? `<b>Destination:</b> ${esc(data.destination)}`
      : "",
    `<b>Dates:</b> ${esc(formatDateEnIN(data.startDate))}${data.endDate ? ` → ${esc(formatDateEnIN(data.endDate))}` : ""}`,
    `<b>Travellers:</b> ${esc(data.travellers || "?")}`,
    data.tripType ? `<b>Trip type:</b> ${esc(data.tripType)}` : "",
    data.vehiclePreference
      ? `<b>Vehicle preference:</b> ${esc(data.vehiclePreference)}`
      : "",
    data.message ? `<b>Note:</b> ${esc(data.message)}` : "",
  ]
    .filter(Boolean)
    .join("\n");
}
