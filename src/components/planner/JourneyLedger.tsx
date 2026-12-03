"use client";

import Image from "next/image";
import { useState, type MouseEvent, type RefObject } from "react";
import { business, callUrl } from "@/lib/business";
import { goTo, goToStep } from "@/components/planner/focus";
import { getPlace } from "@/lib/destinations";
import type { DraftError, DraftField, FailureReason } from "@/lib/inquiry";
import type { PlannerStop } from "@/lib/planner-store";
import type { SubmitState } from "@/components/planner/useInquirySubmit";
import { cn } from "@/lib/utils";

export const FIELD_IDS: Record<DraftField, string> = {
  pickup: "tp-pickup",
  destination: "tp-add-stop",
  startDate: "tp-start",
  endDate: "tp-end",
  travellers: "tp-people",
  name: "tp-name",
  phone: "tp-phone",
  email: "tp-email",
};

/** Compact names for the list shown before anyone has tried to send. */
const NEEDED: Record<DraftField, string> = {
  pickup: "Pickup",
  destination: "A destination",
  startDate: "Travel date",
  endDate: "Return date",
  travellers: "Travellers",
  name: "Your name",
  phone: "Mobile number",
  email: "Email",
};

const FAILURE_COPY: Record<FailureReason, string> = {
  rate_limited:
    "Please try again in a minute — or Call or SMS us with the summary.",
  server: "Couldn't complete online. Please Call or SMS us with the summary.",
  channel: "Couldn't complete online. Please Call or SMS us with the summary.",
  unconfirmed:
    "We couldn't confirm that your enquiry arrived. Call or SMS us to be sure; sending again could reach us twice.",
  offline:
    "You're offline, so nothing was sent. Call or SMS us with the summary.",
};

function focusField(e: MouseEvent, field: DraftField) {
  e.preventDefault();
  goTo(`#${FIELD_IDS[field]}`);
}

export type LedgerFact = {
  label: string;
  value: string;
  empty?: boolean;
  /** Takes the full width of the two-column fact list. */
  wide?: boolean;
  /** Selector of the control that changes this fact. */
  edit: string;
};

export type LedgerProps = {
  /** False until hydrated: a native submit would put details in the URL. */
  ready: boolean;
  stops: PlannerStop[];
  pickup: string;
  roundTrip: boolean;
  facts: LedgerFact[];
  summaryText: string;
  hasDestination: boolean;
  smsHref: string | null;
  whatsappHref: string | null;
  errors: DraftError[];
  attempted: boolean;
  result: SubmitState;
  /** The form no longer matches what `result` was about. */
  stale: boolean;
  phone: string;
  errorsRef: RefObject<HTMLDivElement | null>;
  onClear: (forgetContact: boolean) => void;
};

export function JourneyLedger({ errorsRef, ...props }: LedgerProps) {
  const { stops, result, stale, errors, attempted } = props;
  const status = result.status;
  const current = status !== "idle" && !stale;
  const sending = status === "sending";
  const sent = current && status === "sent";
  const demo = current && status === "not_configured";
  const failed = current && result.status === "failed" ? result.reason : null;
  const needsFallback = demo || Boolean(failed);

  // The photograph follows the first listed place, so it is never of
  // somewhere the customer is not going.
  const photoId = stops.find((s) => s.placeId)?.placeId;
  const photo = photoId ? getPlace(photoId) : undefined;

  const buttonLabel = sending
    ? "Sending…"
    : sent
      ? "Enquiry sent"
      : status === "sent" && stale
        ? "Send updated enquiry"
        : failed
          ? "Try sending again"
          : "Send enquiry";

  return (
    <section className="tp-ledger dark-surface" aria-labelledby="tp-ledger-title">
      {photo && (
        <figure className="tp-photo" style={{ background: photo.avg }}>
          <Image
            key={photo.id}
            src={`/images/destinations/${photo.id}-st-900.webp`}
            alt={photo.alt}
            fill
            sizes="(min-width: 1024px) 440px, 100vw"
          />
          <figcaption>
            <a href={photo.creditUrl} target="_blank" rel="noopener noreferrer">
              {photo.name} · {photo.credit}, {photo.license}
            </a>
          </figcaption>
        </figure>
      )}

      <div className="tp-ledger-body">
        <div className="tp-ledger-head">
          <h3 id="tp-ledger-title" className="tp-ledger-title" tabIndex={-1}>
            Your journey
          </h3>
          <button
            type="button"
            className="tp-link btn-press"
            onClick={() => goToStep(1)}
          >
            Edit route
          </button>
        </div>

        <ol className="tp-road">
          <li className="tp-node is-start">
            <span className="tp-node-k">Pickup</span>
            <span className="tp-node-v" dir="auto">
              {props.pickup.trim() || "Add a pickup point"}
            </span>
          </li>
          {stops.length === 0 && (
            <li className="tp-node is-empty">
              <span className="tp-node-k">Destination</span>
              <span className="tp-node-v">Your first place goes here</span>
            </li>
          )}
          {stops.map((s, i) => (
            <li key={s.key} className="tp-node">
              <span className="tp-node-k">
                {!props.roundTrip && i === stops.length - 1
                  ? "Final stop"
                  : `Stop ${i + 1}`}
              </span>
              <span className="tp-node-v" dir="auto">
                {s.name}
              </span>
            </li>
          ))}
          {props.roundTrip && (
            <li className="tp-node is-return">
              <span className="tp-node-k">Return</span>
              <span className="tp-node-v" dir="auto">
                {props.pickup.trim() || "Back to your pickup point"}
              </span>
            </li>
          )}
        </ol>

        <dl className="tp-facts">
          {props.facts.map((f) => (
            <div key={f.label} className={cn(f.wide && "is-wide")}>
              <dt>{f.label}</dt>
              <dd className={cn(f.empty && "is-empty")} dir="auto">
                {f.value}
              </dd>
              {/* A second <dd> keeps the list valid; its button covers the row. */}
              <dd className="tp-edit">
                <button
                  type="button"
                  aria-label={`Edit ${f.label.toLowerCase()}`}
                  onClick={() => goTo(f.edit)}
                >
                  <span aria-hidden="true">Edit</span>
                </button>
              </dd>
            </div>
          ))}
        </dl>

        <MessagePreview text={props.summaryText} />

        <div className="tp-foot">
          <p className="tp-fine">
            Your trip and details stay in this tab until you close it.
          </p>
          {/* Not mid-send: the reply would land on a trip that no longer exists. */}
          {!sending && <ClearTrip onClear={props.onClear} />}
        </div>
      </div>

      <div className="tp-send">
        <div
          ref={errorsRef}
          tabIndex={-1}
          className={cn("tp-todo", attempted && errors.length > 0 && "is-error")}
          hidden={errors.length === 0}
          role={attempted && errors.length ? "alert" : "group"}
          aria-labelledby="tp-todo-title"
        >
          <p id="tp-todo-title">
            {attempted ? "Please fix these before sending" : "Still needed"}
          </p>
          <ul>
            {errors.map((e) => (
              <li key={e.field}>
                <a
                  href={`#${FIELD_IDS[e.field]}`}
                  onClick={(ev) => focusField(ev, e.field)}
                >
                  {attempted ? e.message : NEEDED[e.field]}
                </a>
              </li>
            ))}
          </ul>
        </div>

        <div role="status" className="tp-result">
          {sending && result.status === "sending" && result.slow && (
            <p>
              Still sending. This is taking longer than usual; Call and SMS
              below work too.
            </p>
          )}
          {sent && (
            <p className="tp-result-ok">
              Enquiry sent. We&apos;ll call you back on {props.phone}.
            </p>
          )}
          {demo && (
            <>
              <p className="tp-result-title">
                Demo mode — not sent to the business.
              </p>
              <p>
                Online delivery isn&apos;t configured on this preview. Use Call
                or SMS below to reach us for real.
              </p>
            </>
          )}
          {status === "sent" && stale && (
            <p>You&apos;ve changed the trip since sending it.</p>
          )}
        </div>
        {failed && (
          <p role="alert" className="tp-result tp-result-title">
            {FAILURE_COPY[failed]}
          </p>
        )}

        {sent && (
          <button
            type="button"
            className="tp-link btn-press tp-again"
            onClick={() => {
              props.onClear(false);
              goToStep(1);
            }}
          >
            Plan another trip
          </button>
        )}

        <button
          type="submit"
          disabled={!props.ready}
          className={cn("tp-btn tp-btn-send btn-press", needsFallback && "is-quiet")}
          // Not `disabled`: that would drop keyboard focus mid-send.
          aria-disabled={sending || sent || undefined}
          aria-busy={sending || undefined}
        >
          {buttonLabel}
        </button>

        <div className={cn("tp-alt", needsFallback && "is-lead")}>
          {props.smsHref ? (
            <a href={props.smsHref} className="tp-btn tp-btn-line btn-press">
              <span>
                SMS<span className="tp-alt-more"> this summary</span>
              </span>
            </a>
          ) : (
            <button
              type="button"
              disabled
              title="Add a destination to SMS this enquiry"
              className="tp-btn tp-btn-line"
            >
              <span>
                SMS<span className="tp-alt-more"> this summary</span>
              </span>
            </button>
          )}
          <a href={callUrl()} className="tp-btn tp-btn-line btn-press">
            <span>
              Call
              <span className="tp-alt-more"> {business.phoneDisplay}</span>
            </span>
          </a>
          {props.whatsappHref && (
            <a
              href={props.whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="tp-btn tp-btn-line btn-press"
            >
              Send trip details on WhatsApp
            </a>
          )}
        </div>
        {props.whatsappHref ? (
          <p className="tp-fine">
            Opens WhatsApp with a draft for you to review. Sending the message is
            up to you — opening the link does not confirm delivery.
          </p>
        ) : null}
        {!props.hasDestination && (
          <p className="tp-fine">
            Add a destination to message your summary.
          </p>
        )}
      </div>
    </section>
  );
}

function MessagePreview({ text }: { text: string }) {
  const [copy, setCopy] = useState<{ text: string; ok: boolean } | null>(null);
  const state = copy && copy.text === text ? copy : null;

  const onCopy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopy({ text, ok: true });
    } catch {
      setCopy({ text, ok: false });
    }
  };

  return (
    <details className="tp-preview">
      <summary>Read the SMS summary</summary>
      <pre dir="auto">{text}</pre>
      <p className="tp-fine">
        Your number and email are left out: a text already shows your number.
      </p>
      <button type="button" className="tp-link btn-press" onClick={onCopy}>
        {state?.ok ? "Copied" : "Copy summary"}
      </button>
      <span className="tp-fine" role="status">
        {state && !state.ok ? "Couldn't copy. Select the text above instead." : ""}
      </span>
    </details>
  );
}

/** Two taps, so a stray one can't wipe a trip. */
function ClearTrip({ onClear }: { onClear: (forgetContact: boolean) => void }) {
  const [asking, setAsking] = useState(false);
  const focusSoon = (id: string) =>
    requestAnimationFrame(() => document.getElementById(id)?.focus());

  if (!asking) {
    return (
      <button
        id="tp-clear"
        type="button"
        className="tp-link btn-press"
        onClick={() => {
          setAsking(true);
          focusSoon("tp-clear-no");
        }}
      >
        Clear trip
      </button>
    );
  }
  return (
    <div className="tp-confirm" role="group" aria-labelledby="tp-clear-q">
      <p id="tp-clear-q">Clear places, dates and preferences?</p>
      {(
        [
          ["Yes, clear", false],
          ["Clear my details too", true],
        ] as const
      ).map(([label, forgetContact]) => (
        <button
          key={label}
          type="button"
          className="tp-link btn-press"
          onClick={() => {
            onClear(forgetContact);
            setAsking(false);
            focusSoon("tp-clear");
          }}
        >
          {label}
        </button>
      ))}
      <button
        id="tp-clear-no"
        type="button"
        className="tp-link btn-press"
        onClick={() => {
          setAsking(false);
          focusSoon("tp-clear");
        }}
      >
        Keep my trip
      </button>
    </div>
  );
}
