"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { callUrl, smsUrl, whatsappUrl } from "@/lib/business";
import { config } from "@/lib/config";
import {
  getPlace,
  plannerPlaces,
  regions,
} from "@/lib/destinations";
import {
  flexibleMonthLabel,
  formatDateDdMmYyyy,
  formatInquiryMessage,
  peopleLabel,
  resolvePlannerStartDate,
  type InquiryPayload,
} from "@/lib/inquiry";
import { usePlanner } from "@/lib/planner-store";
import { useDialog } from "@/hooks/useDialog";
import { cn } from "@/lib/utils";

const MONTHS = [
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

const TRIP_TYPES = [
  { id: "outstation", label: "Outstation" },
  { id: "local", label: "Local / city" },
  { id: "airport", label: "Airport transfer" },
  { id: "pilgrimage", label: "Pilgrimage" },
  { id: "other", label: "Other" },
] as const;

const VEHICLES = [
  { id: "", label: "No preference" },
  { id: "sedan", label: "Sedan (preference)" },
  { id: "suv", label: "SUV (preference)" },
  { id: "tempo-traveller", label: "Tempo traveller (preference)" },
] as const;

const PLACE_PLACEHOLDER = "a few places you choose";

type Sheet = "places" | "month" | "pickup" | "note";

type SubmitState =
  | { status: "idle" }
  | { status: "sending" }
  | { status: "sent" }
  | { status: "not_configured" }
  | { status: "failed"; message: string }
  | { status: "validation"; message: string };

export function TripPlanner() {
  const { state, setField, togglePlace, removePlace, hydrated } = usePlanner();
  const [sheetRef, sheetDialog] = useDialog();
  const [sheet, setSheet] = useState<Sheet | null>(null);
  const [submit, setSubmit] = useState<SubmitState>({ status: "idle" });
  const [honeypot, setHoneypot] = useState("");
  const lastTrigger = useRef<HTMLElement | null>(null);
  // Client-only clock via planner hydration — never call new Date() during prerender
  const today = hydrated ? new Date() : null;

  const selectedPlaces = state.placeIds
    .map((id) => getPlace(id))
    .filter(Boolean) as NonNullable<ReturnType<typeof getPlace>>[];

  const placeNames = selectedPlaces.map((p) => p.name);
  const customDest = state.customDestination.trim();
  const destinationParts = [
    ...placeNames,
    ...(customDest ? [customDest] : []),
  ];
  const destinationKey = destinationParts.join(", ");
  const hasDestination = destinationKey.length > 0;
  const destinationLabel = hasDestination
    ? destinationKey
    : PLACE_PLACEHOLDER;
  const whenLabel = state.exactDate
    ? formatDateDdMmYyyy(state.exactDate)
    : today
      ? flexibleMonthLabel(state.month, today)
      : state.month;

  // Only resolve flexible labels after client clock hydrates — never call
  // new Date() during prerender (Next cache Components).
  const startDate =
    state.exactDate && /^\d{4}-\d{2}-\d{2}$/.test(state.exactDate)
      ? state.exactDate
      : today
        ? resolvePlannerStartDate({
            exactDate: "",
            month: state.month,
            from: today,
          })
        : "";

  const payload: InquiryPayload = {
    name: state.name,
    phone: state.phone,
    email: state.email,
    pickup: state.pickup || "Delhi",
    destination: destinationKey,
    startDate,
    endDate: state.endDate,
    travellers: String(state.people),
    tripType: state.tripType,
    vehiclePreference: state.vehiclePreference,
    message: state.note,
    company: honeypot,
  };

  // Summary/SMS never use the sentence placeholder ("a few places you choose")
  const summaryText = formatInquiryMessage(payload);

  const wa =
    config.whatsappEnabled && hasDestination
      ? whatsappUrl(summaryText)
      : null;
  const sms = hasDestination ? smsUrl(summaryText) : null;

  const openSheet = (kind: Sheet, trigger: HTMLElement | null) => {
    lastTrigger.current = trigger;
    setSheet(kind);
  };

  const closeSheet = useCallback(() => {
    sheetDialog.close();
    setSheet(null);
  }, [sheetDialog]);

  // Open after React commits sheet content into the dialog
  useEffect(() => {
    if (sheet) sheetDialog.open(lastTrigger.current);
  }, [sheet, sheetDialog]);

  const onSubmit = async () => {
    if (!hasDestination) {
      setSubmit({
        status: "validation",
        message: "Please add a destination — pick a place or type one.",
      });
      return;
    }
    if (!state.phone.trim()) {
      setSubmit({
        status: "validation",
        message: "Please enter your mobile number so we can call you back.",
      });
      return;
    }
    setSubmit({ status: "sending" });
    try {
      const res = await fetch("/api/inquiry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = (await res.json()) as {
        ok?: boolean;
        delivered?: string;
        reason?: string;
        mode?: string;
        error?: string;
        errors?: Record<string, string>;
      };

      if (!res.ok || json.ok === false) {
        if (!res.ok && res.status === 429) {
          setSubmit({
            status: "failed",
            message:
              "Please try again in a minute — or Call or SMS us with the summary.",
          });
          return;
        }
        // 5xx / ok:false without field errors → failed (Call/SMS), not validation
        if ((!res.ok && res.status >= 500) || !json.errors) {
          setSubmit({
            status: "failed",
            message:
              "We couldn't complete online. Please Call or SMS us with the summary.",
          });
          return;
        }
        const firstErr = Object.values(json.errors)[0];
        setSubmit({
          status: "validation",
          message: firstErr || "Please check the enquiry details.",
        });
        return;
      }

      // Live delivery only — never claim "sent" in demo / honeypot / fallback
      if (
        json.mode === "live" &&
        (json.delivered === "sent" || json.delivered === "telegram")
      ) {
        setSubmit({ status: "sent" });
        return;
      }

      if (
        json.delivered === "fallback" &&
        (json.reason === "not_configured" || json.reason === "demo")
      ) {
        setSubmit({ status: "not_configured" });
        return;
      }

      if (json.delivered === "honeypot" || json.mode === "demo") {
        setSubmit({ status: "not_configured" });
        return;
      }

      if (json.delivered === "fallback") {
        setSubmit({
          status: "failed",
          message:
            "We couldn't reach the online channel. Please Call or SMS us with the summary.",
        });
        return;
      }

      setSubmit({
        status: "failed",
        message: "Something went wrong. Please Call or SMS us.",
      });
    } catch {
      setSubmit({
        status: "failed",
        message: "Network error. Please Call or SMS us with the summary.",
      });
    }
  };

  // Expose addPlace for gallery via store — already on context

  return (
    <section
      id="plan"
      className="bg-sand px-4 py-20 md:px-8 md:py-28"
      aria-labelledby="plan-heading"
      data-planner
    >
      <div className="mx-auto max-w-3xl">
        <p className="font-label">Trip planner</p>
        <h2
          id="plan-heading"
          className="font-display mt-3 text-[clamp(1.85rem,4vw,3rem)] font-normal leading-tight text-forest"
        >
          Compose your journey
        </h2>
        <p className="mt-3 max-w-[42ch] text-stone">
          Request a personalized quote. Choose places and dates, leave your
          name and phone, then send the enquiry.
        </p>

        <p
          className="font-display mt-10 text-[22px] font-normal leading-relaxed text-charcoal md:text-[28px]"
          aria-live="polite"
        >
          I&apos;d like to travel from{" "}
          <button
            type="button"
            className="btn-press min-h-11 underline decoration-forest underline-offset-4 text-forest"
            aria-haspopup="dialog"
            onClick={(e) => openSheet("pickup", e.currentTarget)}
          >
            {state.pickup || "Delhi"}
          </button>{" "}
          to{" "}
          <button
            type="button"
            className={cn(
              "btn-press min-h-11 underline decoration-forest underline-offset-4",
              hasDestination ? "text-forest" : "text-stone italic",
            )}
            aria-haspopup="dialog"
            onClick={(e) => openSheet("places", e.currentTarget)}
          >
            {destinationLabel}
          </button>
          , around{" "}
          <button
            type="button"
            className="btn-press min-h-11 underline decoration-forest underline-offset-4 text-forest"
            aria-haspopup="dialog"
            onClick={(e) => openSheet("month", e.currentTarget)}
          >
            {whenLabel}
          </button>
          , with{" "}
          <span className="inline-flex items-center gap-2 align-middle">
            <button
              type="button"
              className="btn-press inline-flex min-h-12 min-w-12 items-center justify-center border border-forest/30 text-forest"
              aria-label="Fewer people"
              onClick={() =>
                setField("people", Math.max(1, state.people - 1))
              }
            >
              −
            </button>
            <span className="min-w-[4ch] text-center tabular-nums">
              {peopleLabel(state.people)}
            </span>
            <button
              type="button"
              className="btn-press inline-flex min-h-12 min-w-12 items-center justify-center border border-forest/30 text-forest"
              aria-label="More people"
              onClick={() =>
                setField("people", Math.min(40, state.people + 1))
              }
            >
              ＋
            </button>
          </span>
          .{" "}
          <button
            type="button"
            className="btn-press min-h-11 text-[17px] text-stone underline decoration-hairline underline-offset-4"
            aria-haspopup="dialog"
            onClick={(e) => openSheet("note", e.currentTarget)}
          >
            {state.note ? "Edit note" : "Add a note"}
          </button>
        </p>

        <div className="mt-6 flex flex-wrap gap-2">
          {selectedPlaces.map((place) => (
            <button
              key={place.id}
              type="button"
              className="btn-press inline-flex min-h-11 items-center gap-2 rounded-sm bg-forest py-1 pl-1 pr-3 text-ivory"
              onClick={() => removePlace(place.id)}
              aria-label={`Remove ${place.name}`}
            >
              <span className="relative h-9 w-9 overflow-hidden rounded-[2px]">
                <Image
                  src={place.image}
                  alt=""
                  fill
                  sizes="36px"
                  className="object-cover"
                />
              </span>
              <span className="text-[14px]">{place.name}</span>
              <span aria-hidden className="text-mist">
                ×
              </span>
            </button>
          ))}
          {customDest && (
            <button
              type="button"
              className="btn-press inline-flex min-h-11 items-center gap-2 rounded-sm bg-forest py-1 px-3 text-ivory"
              onClick={() => setField("customDestination", "")}
              aria-label={`Remove ${customDest}`}
            >
              <span className="text-[14px]">{customDest}</span>
              <span aria-hidden className="text-mist">
                ×
              </span>
            </button>
          )}
          <button
            type="button"
            className="btn-press inline-flex min-h-11 items-center gap-2 rounded-sm border border-forest/30 px-3 text-forest"
            onClick={(e) => openSheet("places", e.currentTarget)}
          >
            <span aria-hidden>＋</span> Add destination
          </button>
        </div>

        {/* Contact + preferences */}
        <div className="mt-10 grid gap-4 sm:grid-cols-2">
          <label className="block text-[14px] text-stone sm:col-span-2">
            Pickup location *
            <input
              type="text"
              name="pickup"
              autoComplete="street-address"
              required
              placeholder="Delhi, Tilak Nagar / airport / hotel"
              value={state.pickup}
              onChange={(e) => setField("pickup", e.target.value)}
              className="mt-1 min-h-12 w-full border border-hairline bg-ivory px-3 text-charcoal"
            />
          </label>
          <label className="block text-[14px] text-stone">
            Your name *
            <input
              type="text"
              name="name"
              autoComplete="name"
              required
              value={state.name}
              onChange={(e) => setField("name", e.target.value)}
              className="mt-1 min-h-12 w-full border border-hairline bg-ivory px-3 text-charcoal"
            />
          </label>
          <label className="block text-[14px] text-stone">
            Mobile (India) *
            <input
              type="tel"
              name="phone"
              autoComplete="tel"
              inputMode="tel"
              required
              placeholder="98XXXXXXXX"
              value={state.phone}
              onChange={(e) => setField("phone", e.target.value)}
              className="mt-1 min-h-12 w-full border border-hairline bg-ivory px-3 text-charcoal"
            />
          </label>
          <label className="block text-[14px] text-stone sm:col-span-2">
            Email (optional)
            <input
              type="email"
              name="email"
              autoComplete="email"
              value={state.email}
              onChange={(e) => setField("email", e.target.value)}
              className="mt-1 min-h-12 w-full border border-hairline bg-ivory px-3 text-charcoal"
            />
          </label>
          <fieldset className="sm:col-span-2">
            <legend className="text-[14px] text-stone">Trip type</legend>
            <div className="mt-2 flex flex-wrap gap-2">
              {TRIP_TYPES.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  className={cn(
                    "btn-press min-h-11 rounded-sm px-3 text-[14px]",
                    state.tripType === t.id
                      ? "bg-forest text-ivory"
                      : "bg-ivory text-charcoal border border-hairline",
                  )}
                  aria-pressed={state.tripType === t.id}
                  onClick={() => setField("tripType", t.id)}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </fieldset>
          <label className="block text-[14px] text-stone sm:col-span-2">
            Vehicle preference (optional)
            <select
              className="mt-1 min-h-12 w-full border border-hairline bg-ivory px-3 text-charcoal"
              value={state.vehiclePreference}
              onChange={(e) => setField("vehiclePreference", e.target.value)}
            >
              {VEHICLES.map((v) => (
                <option key={v.id || "none"} value={v.id}>
                  {v.label}
                </option>
              ))}
            </select>
          </label>
        </div>

        {/* Honeypot */}
        <div className="absolute -left-[9999px] h-0 w-0 overflow-hidden" aria-hidden>
          <label>
            Company
            <input
              type="text"
              tabIndex={-1}
              autoComplete="off"
              value={honeypot}
              onChange={(e) => setHoneypot(e.target.value)}
            />
          </label>
        </div>

        {/* Summary + submit */}
        <div className="relative mt-12 border border-hairline bg-ivory p-6 md:p-8">
          <span
            aria-hidden
            className="pointer-events-none absolute left-0 top-0 h-4 w-4 border-l-[1.5px] border-t-[1.5px] border-gold"
          />
          <span
            aria-hidden
            className="pointer-events-none absolute bottom-0 right-0 h-4 w-4 border-b-[1.5px] border-r-[1.5px] border-gold"
          />
          <p className="font-label">Your enquiry</p>
          <pre className="mt-3 whitespace-pre-wrap font-sans text-[15px] leading-relaxed text-charcoal">
            {summaryText}
          </pre>
          <p className="mt-4 text-[14px] text-stone">
            Request a personalized quote.
          </p>
          {!hasDestination && (
            <p className="mt-3 text-[15px] text-stone" role="status">
              Add a destination (pick a place or type one) to send or SMS this
              enquiry.
            </p>
          )}

          {submit.status === "sent" && (
            <p className="mt-4 text-[15px] text-forest" role="status">
              {state.phone
                ? `Enquiry received. We'll call you back on ${state.phone}.`
                : "Enquiry received."}
            </p>
          )}
          {submit.status === "not_configured" && (
            <div className="mt-4 space-y-2" role="status">
              <p className="text-[15px] font-medium text-charcoal">
                Demo mode — not sent to the business.
              </p>
              <p className="text-[14px] text-stone">
                Online delivery isn&apos;t configured on this preview. Use Call
                or SMS with the summary above to reach us for real.
              </p>
            </div>
          )}
          {submit.status === "failed" && (
            <div className="mt-4 space-y-2" role="alert">
              <p className="text-[15px] font-medium text-charcoal">
                Couldn&apos;t complete online.
              </p>
              <p className="text-[14px] text-stone">{submit.message}</p>
            </div>
          )}
          {submit.status === "validation" && (
            <p className="mt-4 text-[15px] text-stone" role="alert">
              {submit.message === "Please add a destination — pick a place or type one." ||
              submit.message ===
                "Please enter your mobile number so we can call you back."
                ? submit.message
                : "Please check the enquiry details and try again."}
            </p>
          )}

          <div className="mt-6 flex flex-wrap gap-3">
            <button
              type="button"
              className="btn-press btn-forest inline-flex min-h-12 items-center rounded-sm bg-forest px-6 text-ivory disabled:opacity-60"
              disabled={submit.status === "sending" || !hasDestination}
              onClick={onSubmit}
            >
              {submit.status === "sending" ? "Sending…" : "Send enquiry"}
            </button>
            <a
              href={callUrl()}
              className="btn-press inline-flex min-h-12 items-center rounded-sm border border-forest px-6 text-forest"
            >
              Call
            </a>
            {sms ? (
              <a
                href={sms}
                className="btn-press inline-flex min-h-12 items-center rounded-sm border border-forest px-6 text-forest"
              >
                SMS
              </a>
            ) : (
              <button
                type="button"
                disabled
                aria-disabled="true"
                title="Add a destination to SMS this enquiry"
                className="inline-flex min-h-12 items-center rounded-sm border border-forest/40 px-6 text-stone opacity-60"
              >
                SMS
              </button>
            )}
            {wa && (
              <a
                href={wa}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-press inline-flex min-h-12 items-center rounded-sm border border-forest px-6 text-forest"
              >
                WhatsApp
              </a>
            )}
          </div>
        </div>
      </div>

      <dialog
        ref={sheetRef}
        className="fixed inset-x-0 bottom-0 top-auto m-0 w-full max-w-none rounded-t-md border-0 bg-ivory p-0 shadow-[0_-20px_60px_rgba(30,33,32,0.25)] open:max-h-[85svh]"
        aria-labelledby="planner-sheet-title"
        onCancel={(e) => {
          e.preventDefault();
          closeSheet();
        }}
      >
        {sheet && (
          <div className="mx-auto max-w-lg px-5 pb-10 pt-3">
            <div className="flex justify-center">
              <span className="h-1 w-10 rounded-full bg-hairline" aria-hidden />
            </div>
            <div className="mt-4 flex items-center justify-between">
              <h3
                id="planner-sheet-title"
                className="font-display text-[24px] font-normal text-forest"
              >
                {sheet === "places" && "Destination"}
                {sheet === "month" && "Choose dates"}
                {sheet === "pickup" && "Pickup location"}
                {sheet === "note" && "Add a note"}
              </h3>
              <button
                type="button"
                className="btn-press min-h-11 min-w-11 text-forest"
                onClick={closeSheet}
              >
                Done
              </button>
            </div>

            {sheet === "places" && (
              <div className="mt-4 max-h-[50svh] space-y-6 overflow-y-auto">
                <label className="block text-[14px] text-stone">
                  Type a destination
                  <input
                    type="text"
                    className="mt-2 min-h-12 w-full border border-hairline bg-ivory px-3 text-charcoal"
                    placeholder="e.g. Panipat, Chandigarh, your hotel"
                    value={state.customDestination}
                    onChange={(e) =>
                      setField("customDestination", e.target.value)
                    }
                    autoFocus
                  />
                </label>
                <p className="text-[13px] text-stone">
                  Or pick from places people often travel to from Delhi:
                </p>
                {regions.map((region) => (
                  <div key={region.id}>
                    <p className="font-label">{region.label}</p>
                    <ul className="mt-2 space-y-2">
                      {plannerPlaces()
                        .filter((p) => p.regionId === region.id)
                        .map((place) => {
                          const on = state.placeIds.includes(place.id);
                          return (
                            <li key={place.id}>
                              <button
                                type="button"
                                className={cn(
                                  "btn-press flex min-h-14 w-full items-center gap-3 rounded-sm px-2 text-left",
                                  on
                                    ? "bg-forest text-ivory"
                                    : "bg-sand text-charcoal",
                                )}
                                aria-pressed={on}
                                onClick={() => togglePlace(place.id)}
                              >
                                <span className="relative h-12 w-12 shrink-0 overflow-hidden">
                                  <Image
                                    src={place.image}
                                    alt=""
                                    fill
                                    sizes="48px"
                                    className="object-cover"
                                  />
                                </span>
                                <span className="flex-1 text-[16px]">
                                  {place.name}
                                </span>
                                <span aria-hidden className="pr-2">
                                  {on ? "✓" : "＋"}
                                </span>
                              </button>
                            </li>
                          );
                        })}
                    </ul>
                  </div>
                ))}
              </div>
            )}

            {sheet === "pickup" && (
              <div className="mt-4">
                <label className="block text-[14px] text-stone">
                  Where should we pick you up?
                  <input
                    type="text"
                    className="mt-2 min-h-12 w-full border border-hairline bg-ivory px-3 text-charcoal"
                    placeholder="Delhi, Tilak Nagar / airport / hotel"
                    value={state.pickup}
                    onChange={(e) => setField("pickup", e.target.value)}
                    autoFocus
                  />
                </label>
                <p className="mt-3 text-[13px] text-stone">
                  Default is Delhi — change to a neighbourhood, airport, or
                  hotel if you know it.
                </p>
              </div>
            )}

            {sheet === "month" && (
              <div className="mt-4">
                <p className="text-[14px] text-stone">
                  Month only = flexible dates (next occurrence). Pick an exact
                  date only if you know it.
                </p>
                <div className="mt-3 grid grid-cols-3 gap-2">
                  {MONTHS.map((m) => (
                    <button
                      key={m}
                      type="button"
                      className={cn(
                        "btn-press min-h-12 rounded-sm text-[15px]",
                        state.month === m && !state.exactDate
                          ? "bg-forest text-ivory"
                          : "bg-sand text-charcoal",
                      )}
                      onClick={() => {
                        setField("month", m);
                        setField("exactDate", "");
                      }}
                    >
                      {m.slice(0, 3)}
                    </button>
                  ))}
                </div>
                {today && !state.exactDate && (
                  <p className="mt-3 text-[14px] text-forest">
                    Sends as: {flexibleMonthLabel(state.month, today)}
                  </p>
                )}
                <label className="mt-6 block text-[14px] text-stone">
                  Exact start date (optional, shown as dd/mm/yyyy)
                  <input
                    type="date"
                    lang="en-IN"
                    className="mt-2 min-h-12 w-full border border-hairline bg-ivory px-3 text-charcoal"
                    value={state.exactDate}
                    onChange={(e) => setField("exactDate", e.target.value)}
                  />
                </label>
                {state.exactDate && (
                  <p className="mt-2 text-[14px] text-forest">
                    Exact date: {formatDateDdMmYyyy(state.exactDate)}
                  </p>
                )}
                <label className="mt-4 block text-[14px] text-stone">
                  End date (optional)
                  <input
                    type="date"
                    lang="en-IN"
                    className="mt-2 min-h-12 w-full border border-hairline bg-ivory px-3 text-charcoal"
                    value={state.endDate}
                    onChange={(e) => setField("endDate", e.target.value)}
                  />
                </label>
              </div>
            )}

            {sheet === "note" && (
              <textarea
                className="mt-4 min-h-32 w-full border border-hairline bg-ivory p-3 text-charcoal"
                placeholder="Airport pickup, hotel name, anything we should know…"
                value={state.note}
                onChange={(e) =>
                  setField("note", e.target.value.slice(0, 500))
                }
                maxLength={500}
              />
            )}
          </div>
        )}
      </dialog>

    </section>
  );
}
