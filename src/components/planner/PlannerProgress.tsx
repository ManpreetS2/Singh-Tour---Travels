"use client";

import { useEffect, useState, type MouseEvent } from "react";
import { goToReview, goToStep } from "@/components/planner/focus";
import { cn } from "@/lib/utils";

export type ProgressStep = {
  n: number;
  label: string;
  /** Something required is still missing or wrong in this step. */
  needs: boolean;
};

/**
 * The steps as milestones along the top of the form. Every step stays on the
 * page, so jumping about never hides or loses an answer.
 */
export function PlannerProgress({ steps }: { steps: ProgressStep[] }) {
  const [current, setCurrent] = useState(1);

  useEffect(() => {
    if (typeof IntersectionObserver === "undefined") return;
    // The current step is whichever crosses a line 40% down the screen.
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            setCurrent(Number((e.target as HTMLElement).dataset.step));
          }
        }
      },
      { rootMargin: "-40% 0px -59% 0px" },
    );
    document.querySelectorAll("#plan [data-step]").forEach((s) => io.observe(s));
    return () => io.disconnect();
  }, []);

  const jump = (go: () => void) => (e: MouseEvent) => {
    e.preventDefault();
    go();
  };

  return (
    <nav className="tp-progress" aria-label="Planner steps">
      <ol>
        {steps.map((s) => (
          <li key={s.n}>
            <a
              href={`#tp-step-${s.n}`}
              className={cn("btn-press", s.needs && "is-needed")}
              aria-current={current === s.n ? "step" : undefined}
              onClick={jump(() => goToStep(s.n))}
            >
              <span className="tp-pip" aria-hidden="true">
                {s.n}
              </span>
              <span>{s.label}</span>
              <span className="sr-only">
                {s.needs ? ", needs details" : ", nothing missing"}
              </span>
            </a>
          </li>
        ))}
        <li className="tp-progress-review">
          <a href="#tp-review" className="btn-press" onClick={jump(goToReview)}>
            Review
          </a>
        </li>
      </ol>
    </nav>
  );
}
