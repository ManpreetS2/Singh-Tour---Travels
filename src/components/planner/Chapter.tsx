import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/** One step of the configurator, marked with a small highway milestone. */
export function Chapter({
  n,
  title,
  hint,
  done,
  children,
}: {
  n: number;
  title: string;
  hint?: string;
  done: boolean;
  children: ReactNode;
}) {
  const headingId = `tp-ch-${n}`;
  return (
    <section className="tp-ch" aria-labelledby={headingId}>
      <header className="tp-ch-head">
        <span className={cn("tp-stone", done && "is-done")} aria-hidden="true">
          {n}
        </span>
        <div>
          <h3 id={headingId} className="tp-h3">
            {title}
            {done && <span className="sr-only"> (complete)</span>}
          </h3>
          {hint && <p className="tp-hint">{hint}</p>}
        </div>
      </header>
      <div className="tp-ch-body">{children}</div>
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
