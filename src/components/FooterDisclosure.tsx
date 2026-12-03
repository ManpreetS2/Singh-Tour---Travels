"use client";

import { useEffect, useRef, type ReactNode } from "react";

type Props = {
  /** Anchor id (also the hash that force-opens this disclosure). */
  id: string;
  summary: ReactNode;
  children: ReactNode;
  /** Start open from this viewport width up (px); closed below it. */
  openFrom?: number;
};

/**
 * Native <details> that opens itself when its #hash is targeted (the hero's
 * “Photo credit” link points at #credits) and, optionally, on wide screens.
 * Closed on first render so phones never load a long list unasked; the DOM
 * `open` flag is set directly so there is no setState-in-effect.
 */
export function FooterDisclosure({ id, summary, children, openFrom }: Props) {
  const ref = useRef<HTMLDetailsElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (openFrom && window.matchMedia(`(min-width: ${openFrom}px)`).matches) {
      el.open = true;
    }
    const openIfTargeted = () => {
      if (window.location.hash === `#${id}`) el.open = true;
    };
    const onClick = (e: MouseEvent) => {
      const a = (e.target as Element | null)?.closest?.(`a[href="#${id}"]`);
      if (a) el.open = true;
    };
    openIfTargeted();
    window.addEventListener("hashchange", openIfTargeted);
    document.addEventListener("click", onClick);
    return () => {
      window.removeEventListener("hashchange", openIfTargeted);
      document.removeEventListener("click", onClick);
    };
  }, [id, openFrom]);

  return (
    <details ref={ref} id={id} className="ft-disc">
      <summary className="ft-disc-sum">{summary}</summary>
      <div className="ft-disc-body">{children}</div>
    </details>
  );
}
