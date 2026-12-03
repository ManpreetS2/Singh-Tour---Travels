import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/** One step of the configurator, marked with a small highway milestone. */
export function Chapter({
  n,
  title,
  hint,
  done,
  next,
  children,
}: {
  n: number;
  title: string;
  hint?: string;
  done: boolean;
  /** Phone and tablet: carry on to the following step. */
  next: { label: string; onClick: () => void };
  children: ReactNode;
}) {
  const headingId = `tp-ch-${n}`;
  return (
    <section
      id={`tp-step-${n}`}
      className="tp-ch"
      data-step={n}
      aria-labelledby={headingId}
    >
      <header className="tp-ch-head">
        <span className={cn("tp-stone", done && "is-done")} aria-hidden="true">
          {n}
        </span>
        <div>
          <h3 id={headingId} className="tp-h3" tabIndex={-1}>
            {title}
          </h3>
          {hint && <p className="tp-hint">{hint}</p>}
        </div>
      </header>
      <div className="tp-ch-body">
        {children}
        <button type="button" className="tp-next btn-press" onClick={next.onClick}>
          {next.label}
          <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
            <path
              d="M12 5v14M6 13l6 6 6-6"
              stroke="currentColor"
              strokeWidth="1.6"
              fill="none"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>
      </div>
    </section>
  );
}

export function FieldError({ id, message }: { id: string; message?: string }) {
  // Always mounted so aria-describedby has a stable target.
  return (
    <p id={id} className="tp-err">
      {message}
    </p>
  );
}
