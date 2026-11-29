"use client";

import { useId, useState, type FormEvent } from "react";
import { selectTripType } from "@/lib/planner-store";

type Svc = "outstation" | "other";

const COPY: Record<
  Svc,
  { label: string; pane: string; button: string; statusLabel: string }
> = {
  outstation: {
    label: "Trip out of Delhi",
    pane: "Hills, river towns, and the old cities — we drive you from Delhi and bring you back when you are ready.",
    button: "Plan a trip out of Delhi",
    statusLabel: "Outstation",
  },
  other: {
    label: "Something else",
    pane: "An airport run, a day in the city, or a plan that does not fit a label. Tell us what you need.",
    button: "Tell us your plan",
    statusLabel: "Something else",
  },
};

/**
 * Client island: journey choice → merge tripType into planner store, then
 * scroll/focus #plan. No PlannerProvider required.
 */
export function ServicesChoice() {
  const legendId = useId();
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
  };

  return (
    <form
      className="sb-panel"
      action="#plan"
      method="get"
      onSubmit={onSubmit}
    >
      <fieldset>
        <legend id={legendId}>
          <h3 className="sb-legend">What kind of journey?</h3>
        </legend>

        <div
          className="sb-segments"
          role="radiogroup"
          aria-labelledby={legendId}
        >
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
        </button>
      </fieldset>

      <p className="s3-status" role="status" aria-live="polite">
        {status}
      </p>
    </form>
  );
}
