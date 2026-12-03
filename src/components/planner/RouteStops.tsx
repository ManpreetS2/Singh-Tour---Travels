"use client";

import Image from "next/image";
import { useState, type KeyboardEvent } from "react";
import { getPlace, plannerPlaces } from "@/lib/destinations";
import {
  addCustomDestination,
  LIMITS,
  moveStop,
  normText,
  removeCustomDestination,
  removePlace,
  type PlannerStop,
} from "@/lib/planner-store";
import { FieldError } from "@/components/planner/Chapter";

export type StopDraft = {
  text: string;
  error: string;
  setText: (text: string) => void;
  /** Adds whatever is typed. False if it was rejected. */
  commit: () => boolean;
  announcement: string;
  announce: (message: string) => void;
};

const plural = (n: number) => (n === 1 ? "1 stop" : `${n} stops`);

/** State for the "add a place" field, shared with submit. */
export function useStopDraft(): StopDraft {
  const [text, setTextState] = useState("");
  const [error, setError] = useState("");
  const [announcement, announce] = useState("");

  const setText = (next: string) => {
    setTextState(next);
    if (error) setError("");
  };

  const commit = () => {
    const r = addCustomDestination(text, "planner");
    if (r.action === "rejected" || r.action === "full") {
      setError(r.msg || "Your list of places is full. Remove one first.");
      return false;
    }
    const mapped = r.mapped ? (getPlace(r.mapped)?.name ?? r.mapped) : "";
    const name = mapped || r.value;
    const as = mapped && r.typed && r.typed !== mapped ? `“${r.typed}” is ${mapped}. ` : "";
    announce(
      r.action === "noop"
        ? `${as}${name} is already in your trip.`
        : `${as}${name} added to your trip.`,
    );
    setTextState("");
    setError("");
    return true;
  };

  return { text, error, setText, commit, announcement, announce };
}

function Arrow({ up }: { up: boolean }) {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
      <path
        d={up ? "M12 19V5M6 11l6-6 6 6" : "M12 5v14M6 13l6 6 6-6"}
        stroke="currentColor"
        strokeWidth="1.6"
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function RouteStops({
  stops,
  draft,
  error,
  onBlurAway,
  onBrowse,
}: {
  stops: PlannerStop[];
  draft: StopDraft;
  /** Validation message for "no destination yet". */
  error?: string;
  onBlurAway: () => void;
  onBrowse: (trigger: HTMLElement) => void;
}) {
  const chosen = new Set(stops.map((s) => s.placeId));
  const suggestions = plannerPlaces().filter((p) => !chosen.has(p.id));
  const message = draft.error || error;

  const focusSoon = (selector: string) =>
    requestAnimationFrame(() =>
      document.querySelector<HTMLElement>(selector)?.focus(),
    );

  const remove = (stop: PlannerStop, index: number) => {
    if (stop.placeId) removePlace(stop.placeId, "planner");
    else removeCustomDestination(stop.name, "planner");
    draft.announce(
      `${stop.name} removed. ${plural(stops.length - 1)} in your trip.`,
    );
    const next = stops[index + 1] ?? stops[index - 1];
    focusSoon(next ? `[data-remove="${CSS.escape(next.key)}"]` : "#tp-add-stop");
  };

  const move = (stop: PlannerStop, index: number, delta: -1 | 1) => {
    if (!moveStop(stop.key, delta)) return;
    draft.announce(
      `${stop.name} is now stop ${index + 1 + delta} of ${stops.length}.`,
    );
    // Reordering moves the DOM node, which can drop focus.
    focusSoon(`[data-move="${CSS.escape(`${stop.key}|${delta}`)}"]`);
  };

  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key !== "Enter") return;
    // Enter adds a stop; it must never send the whole enquiry.
    e.preventDefault();
    if (!e.nativeEvent.isComposing) draft.commit();
  };

  return (
    <div className="tp-stops">
      <div className="tp-row-head">
        <p className="tp-label" id="tp-stops-label">
          Destinations <span aria-hidden="true">*</span>
        </p>
        <p className="tp-count">{stops.length ? plural(stops.length) : ""}</p>
      </div>

      {stops.length > 0 && (
        <ol className="tp-list" aria-labelledby="tp-stops-label">
          {stops.map((stop, i) => {
            const place = stop.placeId ? getPlace(stop.placeId) : undefined;
            return (
              <li key={stop.key} className="tp-stop">
                <span className="tp-thumb" aria-hidden="true">
                  {place ? (
                    <Image src={place.image} alt="" fill sizes="56px" />
                  ) : (
                    <span className="tp-thumb-own">{stop.name.charAt(0)}</span>
                  )}
                </span>
                <span className="tp-stop-text">
                  <span className="tp-stop-name" dir="auto">
                    {stop.name}
                  </span>
                  <span className="tp-stop-meta">
                    {place ? place.region : "Added by you"}
                  </span>
                </span>
                <span className="tp-stop-actions">
                  {stops.length > 1 &&
                    ([-1, 1] as const).map((delta) => {
                      const off = delta < 0 ? i === 0 : i === stops.length - 1;
                      return (
                        <button
                          key={delta}
                          type="button"
                          className="tp-icon btn-press"
                          data-move={`${stop.key}|${delta}`}
                          // aria-disabled keeps focus on the button at either end.
                          aria-disabled={off || undefined}
                          aria-label={`Move ${stop.name} ${delta < 0 ? "earlier" : "later"}`}
                          onClick={() => !off && move(stop, i, delta)}
                        >
                          <Arrow up={delta < 0} />
                        </button>
                      );
                    })}
                  <button
                    type="button"
                    className="tp-icon btn-press"
                    data-remove={stop.key}
                    aria-label={`Remove ${stop.name}`}
                    onClick={() => remove(stop, i)}
                  >
                    <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
                      <path
                        d="M7 7l10 10M17 7L7 17"
                        stroke="currentColor"
                        strokeWidth="1.6"
                        fill="none"
                        strokeLinecap="round"
                      />
                    </svg>
                  </button>
                </span>
              </li>
            );
          })}
        </ol>
      )}

      {stops.length > 1 && (
        <p className="tp-order">
          Visited from top to bottom. Use the arrows to change the order.
        </p>
      )}

      <label className="tp-sub" htmlFor="tp-add-stop">
        {stops.length ? "Add another place" : "Where would you like to go?"}
      </label>
      <div className="tp-add">
        <input
          id="tp-add-stop"
          className="tp-input"
          type="text"
          list="tp-place-options"
          autoComplete="off"
          enterKeyHint="done"
          maxLength={60}
          placeholder="Any town or city"
          value={draft.text}
          aria-invalid={message ? true : undefined}
          aria-describedby="tp-add-help tp-add-err"
          onChange={(e) => draft.setText(e.target.value)}
          onKeyDown={onKeyDown}
          onBlur={() => {
            if (!normText(draft.text)) onBlurAway();
          }}
        />
        <button
          type="button"
          className="tp-btn tp-btn-solid btn-press"
          onClick={() => {
            if (!draft.commit()) document.getElementById("tp-add-stop")?.focus();
          }}
        >
          Add<span className="sr-only"> place</span>
        </button>
      </div>
      <datalist id="tp-place-options">
        {suggestions.map((p) => (
          <option key={p.id} value={p.name} />
        ))}
      </datalist>
      <FieldError id="tp-add-err" message={message} />
      <p className="tp-help" id="tp-add-help">
        One place at a time. Up to {LIMITS.MAX_CUSTOM} places of your own, plus
        any of the places shown here.
      </p>

      <button
        type="button"
        className="tp-browse btn-press"
        aria-haspopup="dialog"
        onClick={(e) => onBrowse(e.currentTarget)}
      >
        <span className="tp-browse-pics" aria-hidden="true">
          {["amritsar", "jaipur", "manali"].map((id) => (
            <span key={id}>
              <Image src={getPlace(id)!.image} alt="" fill sizes="44px" />
            </span>
          ))}
        </span>
        <span>
          Browse places in photographs
          <span className="tp-browse-meta">
            {plannerPlaces().length} places across north India
          </span>
        </span>
      </button>

      <p className="sr-only" role="status">
        {draft.announcement}
      </p>
    </div>
  );
}
