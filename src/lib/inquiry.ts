import { business } from "@/lib/business";
import { MAX_TRAVELLERS } from "@/lib/config";

export { MAX_TRAVELLERS };

export type TripType =
  | "outstation"
  | "local"
  | "airport"
  | "pilgrimage"
  | "other";

/** Legacy field retained for API compatibility; UI no longer offers a fleet. */
export type VehiclePreference = string;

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
  /** "one-way" | "round-trip"; optional so older callers stay valid. */
  journeyType?: string;
  /** Approximate length for flexible dates: "" | "1" | "2-3" | "4-6" | "7+". */
  duration?: string;
  company?: string;
};

export const JOURNEY_LABELS: Record<string, string> = {
  "round-trip": "Round trip",
  "one-way": "One-way",
};

export const DURATION_LABELS: Record<string, string> = {
  "1": "1 day",
  "2-3": "2–3 days",
  "4-6": "4–6 days",
  "7+": "A week or more",
};

export const TRIP_TYPE_LABELS: Record<string, string> = {
  outstation: "Outstation",
  local: "Local / city",
  airport: "Airport transfer",
  pilgrimage: "Pilgrimage",
  other: "Other",
};

export const VEHICLE_LABELS: Record<string, string> = {
  ertiga: "Suzuki Ertiga",
};

/**
 * Characters for the joined destination list. All listed places plus three
 * typed 40-character ones come to about 235; keep headroom above that.
 */
export const MAX_DESTINATION = 300;
export const MAX_NOTE = 500;
/** Sent as startDate when the customer has not picked a month. */
export const OPEN_DATES_LABEL = "Flexible (month not decided)";

/** Own-property lookup, so input like "constructor" never resolves. */
export function labelFor(map: Record<string, string>, id: string): string {
  return Object.prototype.hasOwnProperty.call(map, id) ? map[id] : id;
}

export type InquiryFieldErrors = Partial<Record<keyof InquiryPayload, string>>;

const MAX = {
  name: 80,
  phone: 24,
  email: 120,
  pickup: 120,
  destination: MAX_DESTINATION,
  // Flexible labels e.g. "September 2027 (flexible dates)" (~33); headroom for copy tweaks
  startDate: 64,
  endDate: 64,
  travellers: 8,
  tripType: 40,
  vehiclePreference: 40,
  message: 1000,
} as const;

/** Separators people type, plus invisible marks that come with pasted contacts. */
const PHONE_NOISE = /[\s\-().\u200b-\u200f\u202a-\u202e\u2060\u2066-\u2069\ufeff]/g;

/** India mobile: optional +91 / 91 / 0, then 10 digits starting 6–9. */
export function isValidIndiaPhone(raw: string): boolean {
  const digits = raw.replace(PHONE_NOISE, "");
  if (/^\+91[6-9]\d{9}$/.test(digits)) return true;
  if (/^91[6-9]\d{9}$/.test(digits)) return true;
  if (/^0?[6-9]\d{9}$/.test(digits)) return true;
  return false;
}

/** "+91 98765 43210" for a valid number, otherwise "". */
export function formatIndiaPhone(raw: string): string {
  if (!isValidIndiaPhone(raw)) return "";
  const ten = raw.replace(PHONE_NOISE, "").slice(-10);
  return `+91 ${ten.slice(0, 5)} ${ten.slice(5)}`;
}

/** True when the number is clearly written with another country's code. */
function isForeignNumber(raw: string): boolean {
  const digits = raw.replace(PHONE_NOISE, "");
  return /^(\+|00)(?!91)\d/.test(digits);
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
    journeyType: oneOf(JOURNEY_LABELS, sanitizeText(body.journeyType, 16)),
    duration: oneOf(DURATION_LABELS, sanitizeText(body.duration, 8)),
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
  if (data.travellers && (n < 1 || n > MAX_TRAVELLERS)) {
    errors.travellers = `Travellers should be between 1 and ${MAX_TRAVELLERS}.`;
  }
  // ISO-shaped values must be real calendar days, in order. Flexible month
  // labels are free text and pass through untouched.
  for (const k of ["startDate", "endDate"] as const) {
    if (ISO_SHAPE.test(data[k]) && !isRealIsoDate(data[k])) {
      errors[k] = "Please choose a real date.";
    }
  }
  if (
    !errors.startDate &&
    !errors.endDate &&
    isRealIsoDate(data.startDate) &&
    isRealIsoDate(data.endDate) &&
    data.endDate < data.startDate
  ) {
    errors.endDate = "The return date is before the start date.";
  }

  return { data, errors };
}

const ISO_SHAPE = /^\d{4}-\d{2}-\d{2}$/;

export function isRealIsoDate(value: string): boolean {
  if (!ISO_SHAPE.test(value)) return false;
  const [y, m, d] = value.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return (
    y >= 2000 &&
    dt.getUTCFullYear() === y &&
    dt.getUTCMonth() === m - 1 &&
    dt.getUTCDate() === d
  );
}

/** Local calendar day as yyyy-mm-dd (not UTC — India is ahead of UTC). */
export function localIsoDate(d: Date = new Date()): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

function oneOf(map: Record<string, string>, value: string): string {
  return Object.prototype.hasOwnProperty.call(map, value) ? value : "";
}

export type DraftField =
  | "pickup"
  | "destination"
  | "startDate"
  | "endDate"
  | "travellers"
  | "name"
  | "phone"
  | "email";

export type DraftError = { field: DraftField; message: string };

export type TripDraft = {
  pickup: string;
  destination: string;
  journeyType: string;
  dateMode: "flexible" | "exact";
  exactDate: string;
  endDate: string;
  travellers: number;
  name: string;
  phone: string;
  email: string;
};

/**
 * Planner-side validation, in on-screen order. Stricter than the server about
 * pickup and past dates: the server stays lenient for older callers.
 * `today` is the customer's local yyyy-mm-dd ("" before hydration).
 */
export function validateTripDraft(draft: TripDraft, today: string): DraftError[] {
  const out: DraftError[] = [];
  const add = (field: DraftField, message: string) =>
    out.push({ field, message });

  if (draft.pickup.trim().length < 2) {
    add("pickup", "Tell us where to pick you up.");
  }
  if (!draft.destination.trim()) {
    add("destination", "Add at least one destination.");
  }
  if (draft.dateMode === "exact") {
    if (!draft.exactDate) {
      add("startDate", "Choose your travel date, or switch to flexible dates.");
    } else if (!isRealIsoDate(draft.exactDate)) {
      add("startDate", "Please choose a real date.");
    } else if (today && draft.exactDate < today) {
      add("startDate", "That date has passed. Choose today or later.");
    }
    if (draft.journeyType === "round-trip" && draft.endDate) {
      if (!isRealIsoDate(draft.endDate)) {
        add("endDate", "Please choose a real date.");
      } else if (draft.exactDate && draft.endDate < draft.exactDate) {
        add("endDate", "The return date is before the start date.");
      } else if (today && draft.endDate < today) {
        add("endDate", "That date has passed. Choose today or later.");
      }
    }
  }
  if (!Number.isInteger(draft.travellers) || draft.travellers < 1) {
    add("travellers", "Enter at least 1 traveller.");
  } else if (draft.travellers > MAX_TRAVELLERS) {
    add(
      "travellers",
      `This form takes up to ${MAX_TRAVELLERS} travellers. For a larger group, message or call us.`,
    );
  }
  if (draft.name.trim().length < 2) {
    add("name", "Please enter your name.");
  }
  if (!draft.phone.trim()) {
    add("phone", "Enter your mobile number so we can call you back.");
  } else if (!isValidIndiaPhone(draft.phone.trim())) {
    add(
      "phone",
      isForeignNumber(draft.phone.trim())
        ? "This form takes Indian mobile numbers only. From abroad, call or SMS us."
        : "Enter a 10-digit Indian mobile number, starting 6–9.",
    );
  }
  const email = draft.email.trim();
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    add("email", "Check the email address, or leave it blank.");
  }
  return out;
}

export type FailureReason =
  | "rate_limited"
  | "server"
  | "channel"
  | "unconfirmed"
  | "offline";

export type DeliveryOutcome =
  | { status: "sent" }
  | { status: "not_configured" }
  | { status: "invalid"; errors: InquiryFieldErrors }
  | { status: "failed"; reason: FailureReason };

/**
 * The one place an API response becomes something we tell the customer.
 * "sent" needs every positive signal; anything unrecognised is a failure.
 */
export function interpretInquiryResponse(
  httpStatus: number,
  body: unknown,
): DeliveryOutcome {
  const json = (body && typeof body === "object" ? body : {}) as {
    ok?: unknown;
    delivered?: unknown;
    reason?: unknown;
    mode?: unknown;
    errors?: unknown;
  };

  if (httpStatus === 429) return { status: "failed", reason: "rate_limited" };

  if (
    httpStatus === 400 &&
    json.errors &&
    typeof json.errors === "object" &&
    Object.keys(json.errors).length > 0
  ) {
    return { status: "invalid", errors: json.errors as InquiryFieldErrors };
  }

  if (httpStatus < 200 || httpStatus >= 300 || json.ok !== true) {
    return { status: "failed", reason: "server" };
  }

  if (
    json.mode === "live" &&
    (json.delivered === "sent" || json.delivered === "telegram")
  ) {
    return { status: "sent" };
  }

  if (
    json.delivered === "fallback" &&
    (json.reason === "not_configured" || json.reason === "demo")
  ) {
    return { status: "not_configured" };
  }

  if (json.delivered === "fallback") {
    return { status: "failed", reason: "channel" };
  }

  // Includes the honeypot reply: nothing reached the business.
  return { status: "failed", reason: "unconfirmed" };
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

export const MONTH_NAMES = [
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

/** The current month and the eleven after it, each with its year. */
export function upcomingMonths(from: Date): { month: string; year: number }[] {
  return Array.from({ length: 12 }, (_, i) => {
    const month = MONTH_NAMES[(from.getMonth() + i) % 12];
    return { month, year: nextOccurrenceYear(month, from) };
  });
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

/** "12 Mar 2027 to 15 Mar 2027", a flexible month label, or "?". */
export function formatWhen(startDate: string, endDate: string): string {
  const start = formatDateEnIN(startDate);
  const end = endDate ? formatDateEnIN(endDate) : "";
  return end && end !== start ? `${start} to ${end}` : start;
}

export function formatInquiryMessage(data: InquiryPayload): string {
  const lines = [
    `Enquiry — ${business.name}`,
    data.name ? `Name: ${data.name}` : "",
    data.phone ? `Phone: ${data.phone}` : "",
    data.email ? `Email: ${data.email}` : "",
    // Never fill in a pickup the customer did not give.
    `Pickup: ${data.pickup || "to be confirmed"}`,
    data.destination ? `To: ${data.destination}` : "",
    data.journeyType
      ? `Journey: ${labelFor(JOURNEY_LABELS, data.journeyType)}`
      : "",
    `When: ${formatWhen(data.startDate, data.endDate)}`,
    data.duration
      ? `Length: about ${labelFor(DURATION_LABELS, data.duration).toLowerCase()}`
      : "",
    `Travellers: ${data.travellers || "?"}`,
    data.tripType
      ? `Trip type: ${labelFor(TRIP_TYPE_LABELS, data.tripType)}`
      : "",
    data.vehiclePreference
      ? `Vehicle preference: ${labelFor(VEHICLE_LABELS, data.vehiclePreference)}`
      : "",
  ].filter(Boolean);
  if (data.message) lines.push(`Note: ${data.message}`);
  return lines.join("\n");
}

/**
 * The summary a customer reviews in SMS or WhatsApp before sending.
 * Phone/email omitted — WhatsApp already carries the sender's number.
 * Vehicle defaults to the business Ertiga (no fleet choices).
 * Opening WhatsApp does not confirm delivery.
 */
export function formatTextSummary(data: InquiryPayload): string {
  return formatInquiryMessage({
    ...data,
    phone: "",
    email: "",
    vehiclePreference: data.vehiclePreference || "ertiga",
  });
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
    data.journeyType
      ? `<b>Journey:</b> ${esc(labelFor(JOURNEY_LABELS, data.journeyType))}`
      : "",
    `<b>Dates:</b> ${esc(formatDateEnIN(data.startDate))}${data.endDate ? ` → ${esc(formatDateEnIN(data.endDate))}` : ""}`,
    data.duration
      ? `<b>Length:</b> about ${esc(labelFor(DURATION_LABELS, data.duration).toLowerCase())}`
      : "",
    `<b>Travellers:</b> ${esc(data.travellers || "?")}`,
    data.tripType
      ? `<b>Trip type:</b> ${esc(labelFor(TRIP_TYPE_LABELS, data.tripType))}`
      : "",
    data.vehiclePreference
      ? `<b>Vehicle preference:</b> ${esc(labelFor(VEHICLE_LABELS, data.vehiclePreference))}`
      : "",
    data.message ? `<b>Note:</b> ${esc(data.message)}` : "",
  ]
    .filter(Boolean)
    .join("\n");
}
