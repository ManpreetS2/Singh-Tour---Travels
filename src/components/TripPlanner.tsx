"use client";

import "@/components/planner/planner.css";
import { useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import { Chapter, FieldError } from "@/components/planner/Chapter";
import { goTo, goToReview, goToStep } from "@/components/planner/focus";
import {
  FIELD_IDS,
  JourneyLedger,
  type LedgerFact,
} from "@/components/planner/JourneyLedger";
import { PlaceSheet } from "@/components/planner/PlaceSheet";
import { PlannerProgress } from "@/components/planner/PlannerProgress";
import { RouteStops, useStopDraft } from "@/components/planner/RouteStops";
import {
  inquirySignature,
  useInquirySubmit,
} from "@/components/planner/useInquirySubmit";
import { smsUrl, whatsappUrl } from "@/lib/business";
import { config } from "@/lib/config";
import {
  DURATION_LABELS,
  flexibleMonthLabel,
  formatDateEnIN,
  formatIndiaPhone,
  formatTextSummary,
  formatWhen,
  isRealIsoDate,
  JOURNEY_LABELS,
  labelFor,
  localIsoDate,
  MAX_NOTE,
  MAX_TRAVELLERS,
  OPEN_DATES_LABEL,
  peopleLabel,
  resolvePlannerStartDate,
  TRIP_TYPE_LABELS,
  upcomingMonths,
  MONTH_NAMES,
  validateTripDraft,
  VEHICLE_LABELS,
  type DraftError,
  type DraftField,
  type InquiryFieldErrors,
  type InquiryPayload,
  type TripDraft,
} from "@/lib/inquiry";
import {
  clearTrip,
  orderedStops,
  PLANNER_TRIP_TYPES,
  readPlanner,
  usePlanner,
  type PlannerState,
} from "@/lib/planner-store";
import { cn } from "@/lib/utils";

const VEHICLES = ["", "sedan", "suv", "tempo-traveller"] as const;

const STEP_FIELDS: DraftField[][] = [
  ["pickup", "destination"],
  ["startDate", "endDate"],
  ["travellers"],
  ["name", "phone", "email"],
];

/** Where Enter (the phone keyboard's "next") goes instead of sending. */
const ENTER_NEXT: Record<string, string> = {
  "tp-pickup": "#tp-add-stop",
  "tp-start": "#tp-end",
  "tp-name": "#tp-phone",
  "tp-phone": "#tp-email",
};

const SERVER_FIELDS: Partial<Record<keyof InquiryPayload, DraftField>> = {
  name: "name",
  phone: "phone",
  email: "email",
  pickup: "pickup",
  destination: "destination",
  startDate: "startDate",
  endDate: "endDate",
  travellers: "travellers",
};

/** Everything derived from stored state, usable in render and in handlers. */
function compose(
  state: PlannerState,
  today: Date | null,
  company: string,
  /** A traveller count typed but not valid for the form; the SMS still says it. */
  typedPeople: string | null,
): InquiryPayload {
  const exact = state.dateMode === "exact";
  // Only resolve month labels once there is a client clock: never call
  // new Date() during prerender.
  const startDate = exact
    ? state.exactDate
    : (today &&
        resolvePlannerStartDate({
          exactDate: "",
          month: state.month,
          from: today,
        })) ||
      OPEN_DATES_LABEL;
  return {
    name: state.name,
    phone: state.phone,
    email: state.email,
    pickup: state.pickup.trim(),
    destination: orderedStops(state)
      .map((s) => s.name)
      .join(", "),
    startDate,
    endDate: exact && state.journey === "round-trip" ? state.endDate : "",
    travellers:
      Number(typedPeople) >= 1 ? String(Number(typedPeople)) : String(state.people),
    tripType: state.tripType,
    vehiclePreference: state.vehiclePreference,
    message: state.note,
    journeyType: state.journey,
    duration: exact ? "" : state.duration,
    company,
  };
}

function toDraft(
  state: PlannerState,
  payload: InquiryPayload,
  travellers: number,
): TripDraft {
  return {
    pickup: state.pickup,
    destination: payload.destination,
    journeyType: state.journey,
    dateMode: state.dateMode,
    exactDate: state.exactDate,
    endDate: state.endDate,
    travellers,
    name: state.name,
    phone: state.phone,
    email: state.email,
  };
}

function fromServer(errors: InquiryFieldErrors): DraftError[] {
  return Object.entries(errors).flatMap(([key, message]) => {
    const field = SERVER_FIELDS[key as keyof InquiryPayload];
    return field && message ? [{ field, message }] : [];
  });
}

export function TripPlanner() {
  const { state, setField, hydrated } = usePlanner();
  const { result, send, reset, forget } = useInquirySubmit();
  const stopDraft = useStopDraft();
  const [sheet, setSheet] = useState<{ trigger: HTMLElement } | null>(null);
  const [honeypot, setHoneypot] = useState("");
  const [touched, setTouched] = useState<ReadonlySet<DraftField>>(new Set());
  const [attempted, setAttempted] = useState(false);
  /** Raw text while the traveller count is being typed. */
  const [peopleText, setPeopleText] = useState<string | null>(null);
  const errorsRef = useRef<HTMLDivElement>(null);

  const today = hydrated ? new Date() : null;
  const todayIso = today ? localIsoDate(today) : "";
  const stops = orderedStops(state);
  const payload = compose(state, today, honeypot, peopleText);
  const travellers = peopleText === null ? state.people : Number(peopleText);
  const overLimit = travellers > MAX_TRAVELLERS;
  const roundTrip = state.journey === "round-trip";
  const exact = state.dateMode === "exact";

  const stale =
    result.status !== "idle" && result.signature !== inquirySignature(payload);
  const localErrors = validateTripDraft(
    toDraft(state, payload, travellers),
    todayIso,
  );
  const serverErrors =
    result.status === "invalid" && !stale ? fromServer(result.errors) : [];
  const errors = [
    ...localErrors,
    ...serverErrors.filter((s) => !localErrors.some((l) => l.field === s.field)),
  ];

  // A complete but wrong value is worth saying at once, without waiting for blur.
  const immediate: Partial<Record<DraftField, boolean>> = {
    startDate: isRealIsoDate(state.exactDate),
    endDate: isRealIsoDate(state.endDate),
    travellers: overLimit,
  };

  const errorFor = (field: DraftField) =>
    serverErrors.find((e) => e.field === field)?.message ??
    (attempted || touched.has(field) || immediate[field]
      ? localErrors.find((e) => e.field === field)?.message
      : undefined);

  const touch = (field: DraftField) =>
    setTouched((prev) => (prev.has(field) ? prev : new Set(prev).add(field)));

  const fieldProps = (field: DraftField, describedBy?: string) => ({
    onBlur: () => touch(field),
    "aria-invalid": errorFor(field) ? true : undefined,
    "aria-describedby": cn(describedBy, `tp-err-${field}`),
  });

  const hasDestination = stops.length > 0;
  const summaryText = formatTextSummary(payload);
  const callback = formatIndiaPhone(state.phone.trim());
  const smsHref = hasDestination ? smsUrl(summaryText) : null;
  const whatsappHref =
    config.whatsappEnabled && hasDestination ? whatsappUrl(summaryText) : null;

  const months = today ? upcomingMonths(today) : null;
  const whenText = exact
    ? state.exactDate
      ? formatWhen(payload.startDate, payload.endDate)
      : "Date not chosen yet"
    : state.month
      ? today
        ? flexibleMonthLabel(state.month, today)
        : state.month
      : "Flexible, month not decided";

  const vehicleText = state.vehiclePreference
    ? labelFor(VEHICLE_LABELS, state.vehiclePreference)
    : "No preference";

  const contact = [state.name.trim(), state.phone.trim()]
    .filter(Boolean)
    .join(" · ");
  const facts: LedgerFact[] = [
    {
      label: "When",
      value: payload.duration
        ? `${whenText}, about ${labelFor(DURATION_LABELS, payload.duration).toLowerCase()}`
        : whenText,
      empty: exact && !state.exactDate,
      wide: true,
      edit: exact ? "#tp-start" : '#plan input[name="month"]:checked',
    },
    {
      label: "Travellers",
      value: overLimit
        ? `${travellers} people, over the form's ${MAX_TRAVELLERS}`
        : peopleLabel(state.people),
      empty: overLimit,
      edit: "#tp-people",
    },
    {
      label: "Journey",
      value: labelFor(JOURNEY_LABELS, state.journey),
      edit: '#plan input[name="journey"]:checked',
    },
    {
      label: "Car",
      value: vehicleText,
      edit: '#plan input[name="vehicle"]:checked',
    },
    {
      label: "Kind",
      value: labelFor(TRIP_TYPE_LABELS, state.tripType),
      edit: "#tp-kind",
    },
    {
      label: "Contact",
      value: contact || "Add your name and number",
      empty: !contact,
      wide: true,
      edit: "#tp-name",
    },
    ...(state.note.trim()
      ? [{ label: "Note", value: state.note, wide: true, edit: "#tp-note" }]
      : []),
  ];

  const has = (...fields: DraftField[]) =>
    localErrors.some((e) => fields.includes(e.field));

  /** What is wrong right now, after adding any place still sitting in its box. */
  const check = () => {
    // Read the store: a commit just now has not re-rendered yet.
    const now = readPlanner();
    const next = compose(now, new Date(), honeypot, peopleText);
    return {
      next,
      problems: validateTripDraft(toDraft(now, next, travellers), localIsoDate()),
    };
  };

  const commitTyped = () => {
    if (!stopDraft.text.trim() || stopDraft.commit()) return true;
    goTo("#tp-add-stop");
    return false;
  };

  /** "Next": show what this step still lacks, or move on. */
  const advance = (step: number) => () => {
    if (step === 1 && !commitTyped()) return;
    const fields = STEP_FIELDS[step - 1];
    const first = check().problems.find((p) => fields.includes(p.field));
    if (first) {
      setTouched((prev) => new Set([...prev, ...fields]));
      goTo(`#${FIELD_IDS[first.field]}`);
    } else if (step < STEP_FIELDS.length) {
      goToStep(step + 1);
    } else {
      goToReview();
    }
  };

  // In a long form, Enter must not send a half-reviewed enquiry. Only the last
  // field (email) and the Send button do that.
  const onKeyDown = (e: KeyboardEvent<HTMLFormElement>) => {
    const el = e.target;
    if (e.key !== "Enter" || e.defaultPrevented || e.nativeEvent.isComposing) return;
    if (!(el instanceof HTMLInputElement) || el.id === "tp-email") return;
    e.preventDefault();
    if (ENTER_NEXT[el.id]) goTo(ENTER_NEXT[el.id]);
  };

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (result.status === "sending") return;
    if (result.status === "sent" && !stale) return;

    // A place typed but not yet added still counts.
    if (!commitTyped()) return;
    const { next, problems } = check();
    if (problems.length) {
      setAttempted(true);
      reset();
      requestAnimationFrame(() => errorsRef.current?.focus());
      return;
    }
    setAttempted(false);
    const outcome = await send(next);
    if (outcome?.status === "invalid") {
      requestAnimationFrame(() => errorsRef.current?.focus());
    }
  };

  const stepPeople = (delta: number) => {
    setPeopleText(null);
    setField(
      "people",
      Math.min(MAX_TRAVELLERS, Math.max(1, state.people + delta)),
    );
  };

  const onClear = (forgetContact: boolean) => {
    clearTrip({ forgetContact });
    forget();
    setAttempted(false);
    setTouched(new Set());
    setPeopleText(null);
    stopDraft.setText("");
    stopDraft.announce(
      forgetContact
        ? "Trip and contact details cleared."
        : "Trip cleared. Your contact details are kept.",
    );
  };

  return (
    <section
      id="plan"
      className="tp"
      aria-labelledby="plan-heading"
      data-planner
      data-ready={hydrated || undefined}
    >
      <div className="tp-wrap">
        <header className="tp-head">
          <div>
            <p className="tp-eyebrow">Trip planner</p>
            <h2 id="plan-heading" tabIndex={-1} className="tp-h2">
              Compose your journey
            </h2>
          </div>
          <p className="tp-lede">
            Choose where to go, when and who is coming. We come back to you with
            a personalized quote.
          </p>
        </header>

        <form
          className="tp-grid"
          onSubmit={onSubmit}
          onKeyDown={onKeyDown}
          noValidate
        >
          <div className="tp-chapters">
            <PlannerProgress
              steps={["Route", "Dates", "People", "Contact"].map((label, i) => ({
                n: i + 1,
                label,
                needs: has(...STEP_FIELDS[i]),
              }))}
            />
            <Chapter
              n={1}
              title="Your route"
              done={!has("pickup", "destination")}
              next={{ label: "Next: dates", onClick: advance(1) }}
            >
              <div className="tp-field">
                <label className="tp-label" htmlFor="tp-pickup">
                  Pickup location <span aria-hidden="true">*</span>
                </label>
                <input
                  id="tp-pickup"
                  name="pickup"
                  className="tp-input"
                  type="text"
                  // Its own autofill section, so filling in contact details
                  // cannot quietly replace the pickup with a home address.
                  autoComplete="section-pickup street-address"
                  enterKeyHint="next"
                  required
                  maxLength={120}
                  placeholder="Area, hotel, station or airport"
                  value={state.pickup}
                  onChange={(e) => setField("pickup", e.target.value)}
                  {...fieldProps("pickup")}
                />
                <FieldError id="tp-err-pickup" message={errorFor("pickup")} />
              </div>

              <fieldset className="tp-field">
                <legend className="tp-label">One way or return?</legend>
                <div className="tp-seg">
                  {(["round-trip", "one-way"] as const).map((id) => (
                    <label key={id}>
                      <input
                        type="radio"
                        name="journey"
                        value={id}
                        checked={state.journey === id}
                        onChange={() => setField("journey", id)}
                      />
                      <span>{JOURNEY_LABELS[id]}</span>
                    </label>
                  ))}
                </div>
                <p className="tp-help">
                  {roundTrip
                    ? "The journey ends back at your pickup point."
                    : "The journey ends at your final stop."}
                </p>
              </fieldset>

              <RouteStops
                stops={stops}
                draft={stopDraft}
                error={errorFor("destination")}
                onBlurAway={() => {
                  if (stops.length) touch("destination");
                }}
                onBrowse={(trigger) => setSheet({ trigger })}
              />

              <div className="tp-field">
                <label className="tp-label" htmlFor="tp-kind">
                  Kind of journey
                </label>
                <select
                  id="tp-kind"
                  className="tp-input tp-select"
                  value={state.tripType}
                  onChange={(e) => setField("tripType", e.target.value)}
                >
                  {PLANNER_TRIP_TYPES.map((id) => (
                    <option key={id} value={id}>
                      {TRIP_TYPE_LABELS[id]}
                    </option>
                  ))}
                </select>
              </div>
            </Chapter>

            <Chapter
              n={2}
              title="Your dates"
              done={!has("startDate", "endDate")}
              next={{ label: "Next: travellers", onClick: advance(2) }}
            >
              <fieldset className="tp-field">
                <legend className="sr-only">How fixed are your dates?</legend>
                <div className="tp-seg">
                  {(
                    [
                      ["flexible", "Flexible"],
                      ["exact", "Exact dates"],
                    ] as const
                  ).map(([id, label]) => (
                    <label key={id}>
                      <input
                        type="radio"
                        name="dateMode"
                        value={id}
                        checked={state.dateMode === id}
                        onChange={() => setField("dateMode", id)}
                      />
                      <span>{label}</span>
                    </label>
                  ))}
                </div>
              </fieldset>

              {exact ? (
                <div className={cn("tp-pair", !roundTrip && "is-single")}>
                  <div className="tp-field">
                    <label className="tp-label" htmlFor="tp-start">
                      {roundTrip ? "Leaving on" : "Travel date"}{" "}
                      <span aria-hidden="true">*</span>
                    </label>
                    <input
                      id="tp-start"
                      className="tp-input tp-date"
                      type="date"
                      lang="en-IN"
                      required
                      min={todayIso || undefined}
                      value={state.exactDate}
                      onChange={(e) => setField("exactDate", e.target.value)}
                      {...fieldProps("startDate", "tp-read-start")}
                    />
                    <p className="tp-help" id="tp-read-start">
                      {state.exactDate
                        ? formatDateEnIN(state.exactDate)
                        : "Day, month and year"}
                    </p>
                    <FieldError
                      id="tp-err-startDate"
                      message={errorFor("startDate")}
                    />
                  </div>
                  {roundTrip && (
                    <div className="tp-field">
                      <label className="tp-label" htmlFor="tp-end">
                        Returning on
                      </label>
                      <input
                        id="tp-end"
                        className="tp-input tp-date"
                        type="date"
                        lang="en-IN"
                        min={state.exactDate || todayIso || undefined}
                        value={state.endDate}
                        onChange={(e) => setField("endDate", e.target.value)}
                        {...fieldProps("endDate", "tp-read-end")}
                      />
                      <p className="tp-help" id="tp-read-end">
                        {state.endDate
                          ? formatDateEnIN(state.endDate)
                          : "Optional if not decided"}
                      </p>
                      <FieldError
                        id="tp-err-endDate"
                        message={errorFor("endDate")}
                      />
                    </div>
                  )}
                </div>
              ) : (
                <>
                  <fieldset className="tp-field">
                    <legend className="tp-label">Around which month?</legend>
                    <div className="tp-months">
                      {(
                        months ??
                        MONTH_NAMES.map((month) => ({ month, year: 0 }))
                      ).map(({ month, year }) => (
                        <label key={month}>
                          <input
                            type="radio"
                            name="month"
                            value={month}
                            checked={state.month === month}
                            onChange={() => setField("month", month)}
                          />
                          <span>
                            <span aria-hidden="true">{month.slice(0, 3)}</span>
                            <span className="sr-only">{month}</span>
                            <small>{year || " "}</small>
                          </span>
                        </label>
                      ))}
                      <label className="tp-months-open">
                        <input
                          type="radio"
                          name="month"
                          value=""
                          checked={!state.month}
                          onChange={() => setField("month", "")}
                        />
                        <span>Not sure yet</span>
                      </label>
                    </div>
                  </fieldset>
                  <div className="tp-field">
                    <label className="tp-label" htmlFor="tp-duration">
                      Roughly how long?
                    </label>
                    <select
                      id="tp-duration"
                      className="tp-input tp-select"
                      value={state.duration}
                      onChange={(e) => setField("duration", e.target.value)}
                    >
                      <option value="">Not sure yet</option>
                      {["1", "2-3", "4-6", "7+"].map((id) => (
                        <option key={id} value={id}>
                          {DURATION_LABELS[id]}
                        </option>
                      ))}
                    </select>
                  </div>
                </>
              )}
            </Chapter>

            <Chapter
              n={3}
              title="Travellers and car"
              done={!has("travellers")}
              next={{ label: "Next: your details", onClick: advance(3) }}
            >
              <div className="tp-field">
                <label className="tp-label" htmlFor="tp-people">
                  How many travellers?
                </label>
                <div className="tp-count-row">
                  <button
                    type="button"
                    className="tp-step btn-press"
                    aria-label="Fewer people"
                    aria-disabled={state.people <= 1 || undefined}
                    onClick={() => stepPeople(-1)}
                  >
                    −
                  </button>
                  <input
                    id="tp-people"
                    className="tp-input tp-people"
                    type="text"
                    inputMode="numeric"
                    autoComplete="off"
                    maxLength={2}
                    value={peopleText ?? String(state.people)}
                    onFocus={(e) => e.target.select()}
                    onChange={(e) => {
                      const text = e.target.value.replace(/\D/g, "");
                      const n = Number(text);
                      setPeopleText(text);
                      if (n >= 1 && n <= MAX_TRAVELLERS) setField("people", n);
                    }}
                    aria-invalid={errorFor("travellers") ? true : undefined}
                    aria-describedby="tp-err-travellers"
                    onBlur={() => {
                      if (!peopleText) setPeopleText(null);
                      else if (travellers >= 1 && travellers <= MAX_TRAVELLERS)
                        setPeopleText(null);
                      else touch("travellers");
                    }}
                  />
                  <button
                    type="button"
                    className="tp-step btn-press"
                    aria-label="More people"
                    aria-disabled={state.people >= MAX_TRAVELLERS || undefined}
                    onClick={() => stepPeople(1)}
                  >
                    +
                  </button>
                  <span className="tp-help" role="status">
                    {peopleLabel(travellers >= 1 ? travellers : state.people)}
                  </span>
                </div>
                <FieldError
                  id="tp-err-travellers"
                  message={errorFor("travellers")}
                />
              </div>

              <fieldset className="tp-field">
                <legend className="tp-label">
                  Vehicle preference <span className="tp-opt">(optional)</span>
                </legend>
                <div className="tp-cars">
                  {VEHICLES.map((id) => (
                    <label key={id || "none"}>
                      <input
                        type="radio"
                        name="vehicle"
                        value={id}
                        checked={state.vehiclePreference === id}
                        onChange={() => setField("vehiclePreference", id)}
                      />
                      <span>{id ? VEHICLE_LABELS[id] : "No preference"}</span>
                    </label>
                  ))}
                </div>
                <p className="tp-help">
                  A preference only. We confirm the vehicle with your quote.
                </p>
              </fieldset>

              <div className="tp-field">
                <label className="tp-label" htmlFor="tp-note">
                  Anything we should know?{" "}
                  <span className="tp-opt">(optional)</span>
                </label>
                <textarea
                  id="tp-note"
                  className="tp-input tp-note"
                  rows={3}
                  maxLength={MAX_NOTE}
                  placeholder="Flight number, elderly travellers, extra luggage…"
                  value={state.note}
                  aria-describedby="tp-note-count"
                  onChange={(e) =>
                    setField("note", e.target.value.slice(0, MAX_NOTE))
                  }
                />
                <p className="tp-help tp-right" id="tp-note-count">
                  {state.note.length} of {MAX_NOTE} characters
                </p>
              </div>
            </Chapter>

            <Chapter
              n={4}
              title="Your details"
              hint="So we can call you back about the quote."
              done={!has("name", "phone", "email")}
              next={{ label: "Review your journey", onClick: advance(4) }}
            >
              <div className="tp-field">
                <label className="tp-label" htmlFor="tp-name">
                  Your name <span aria-hidden="true">*</span>
                </label>
                <input
                  id="tp-name"
                  name="name"
                  className="tp-input"
                  type="text"
                  autoComplete="name"
                  enterKeyHint="next"
                  required
                  maxLength={80}
                  value={state.name}
                  onChange={(e) => setField("name", e.target.value)}
                  {...fieldProps("name")}
                />
                <FieldError id="tp-err-name" message={errorFor("name")} />
              </div>
              <div className="tp-pair">
                <div className="tp-field">
                  <label className="tp-label" htmlFor="tp-phone">
                    Mobile (India) <span aria-hidden="true">*</span>
                  </label>
                  <input
                    id="tp-phone"
                    name="phone"
                    className="tp-input"
                    type="tel"
                    inputMode="tel"
                    autoComplete="tel"
                    enterKeyHint="next"
                    required
                    maxLength={24}
                    placeholder="10-digit number"
                    value={state.phone}
                    onChange={(e) => setField("phone", e.target.value)}
                    {...fieldProps("phone", "tp-read-phone")}
                  />
                  <p className="tp-help tp-read" id="tp-read-phone">
                    {callback && `Callback number: ${callback}`}
                  </p>
                  <FieldError id="tp-err-phone" message={errorFor("phone")} />
                </div>
                <div className="tp-field">
                  <label className="tp-label" htmlFor="tp-email">
                    Email <span className="tp-opt">(optional)</span>
                  </label>
                  <input
                    id="tp-email"
                    name="email"
                    className="tp-input"
                    type="email"
                    autoComplete="email"
                    autoCapitalize="none"
                    enterKeyHint="send"
                    maxLength={120}
                    value={state.email}
                    onChange={(e) => setField("email", e.target.value)}
                    {...fieldProps("email")}
                  />
                  <FieldError id="tp-err-email" message={errorFor("email")} />
                </div>
              </div>
              <p className="tp-help">
                <span aria-hidden="true">* </span>Needed to send the enquiry.
              </p>
            </Chapter>
          </div>

          <div className="tp-aside" id="tp-review">
            <JourneyLedger
              ready={hydrated}
              stops={stops}
              pickup={state.pickup}
              roundTrip={roundTrip}
              facts={facts}
              summaryText={summaryText}
              hasDestination={hasDestination}
              smsHref={smsHref}
              whatsappHref={whatsappHref}
              errors={hydrated ? errors : []}
              attempted={attempted || serverErrors.length > 0}
              result={result}
              stale={stale}
              phone={state.phone}
              errorsRef={errorsRef}
              onClear={onClear}
            />
          </div>

          {/* Honeypot. Deliberately not named like a field browsers autofill. */}
          <div className="tp-hp" aria-hidden="true">
            <label>
              Leave this empty
              <input
                type="text"
                name="stt_hp"
                tabIndex={-1}
                autoComplete="off"
                value={honeypot}
                onChange={(e) => setHoneypot(e.target.value)}
              />
            </label>
          </div>
        </form>
      </div>

      <PlaceSheet
        open={Boolean(sheet)}
        trigger={sheet?.trigger ?? null}
        chosen={state.placeIds}
        count={stops.length}
        onClose={() => {
          setSheet(null);
          touch("destination");
        }}
      />
    </section>
  );
}
