"use client";

import { useState, type FormEvent } from "react";
import { selectTripType } from "@/lib/planner-store";

type Svc = "outstation" | "other";

const COPY: Record<
  Svc,
  { label: string; pane: string; button: string; statusLabel: string }
> = {
  outstation: {
    label: "Trip out of Delhi",
    pane: "A private car with a driver for your journey out of Delhi. Choose places and dates in the planner.",
    button: "Plan a trip out of Delhi",
    statusLabel: "Outstation",
  },
  other: {
    label: "Something else",
    pane: "Need a different kind of journey? Tell us what you have in mind and we will tell you whether we can arrange it.",
    button: "Tell us your plan",
    statusLabel: "Other",
  },
};

/**
 * Client island: journey choice → merge tripType into planner store, then
 * scroll/focus #plan. No PlannerProvider required.
 * Single announcement: role=status only (no planner note / no extra live region).
 */
export function ServicesChoice() {
  const [svc, setSvc] = useState<Svc>("outstation");
  const [status, setStatus] = useState("");

  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    selectTripType(svc, "services");
    const label = COPY[svc].statusLabel;
    setStatus(
      `Added to your trip planner: ${label}. Places and dates you already chose are kept.`,
    );

    const reduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // Wait for status text to layout before scrolling (avoids landing ~50px low).
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        const plan = document.getElementById("plan");
        plan?.scrollIntoView({
          behavior: reduced ? "auto" : "smooth",
          block: "start",
        });

        const heading = document.getElementById("plan-heading");
        if (heading) {
          if (!heading.hasAttribute("tabindex")) {
            heading.setAttribute("tabindex", "-1");
          }
          heading.focus({ preventScroll: true });
        }
      });
    });
  };

  return (
    <form
      className="sb-panel"
      action="#plan"
      method="get"
      onSubmit={onSubmit}
    >
      <fieldset>
        <legend>
          <h3 className="sb-legend">What kind of journey?</h3>
        </legend>

        <div className="sb-segments">
          {(Object.keys(COPY) as Svc[]).map((id) => (
            <label key={id} className="sb-seg">
              <input
                type="radio"
                name="svc"
                value={id}
                checked={svc === id}
                onChange={() => setSvc(id)}
              />
              <span>{COPY[id].label}</span>
            </label>
          ))}
        </div>

        <div className="sb-panes">
          {(Object.keys(COPY) as Svc[]).map((id) => (
            <p
              key={id}
              className="sb-pane"
              hidden={svc !== id}
              id={`svc-pane-${id}`}
            >
              {COPY[id].pane}
            </p>
          ))}
        </div>

        <button type="submit" className="sb-submit">
          {COPY[svc].button}
          <span className="sb-submit-arrow" aria-hidden="true">
            →
          </span>
        </button>
      </fieldset>

      {/* role=status implies polite live region — do not also set aria-live */}
      <p className="s3-status" role="status">
        {status}
      </p>
    </form>
  );
}
