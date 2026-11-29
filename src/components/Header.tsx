"use client";

import { useEffect, useId, useRef, useState } from "react";
import { Wordmark } from "@/components/Wordmark";
import { business, callUrl } from "@/lib/business";
import { useDialog } from "@/hooks/useDialog";
import { cn } from "@/lib/utils";

const nav = [
  { href: "#destinations", label: "Destinations" },
  { href: "#routes", label: "Routes" },
  { href: "#plan", label: "Plan a trip" },
  { href: "#reviews", label: "Reviews" },
] as const;

export function Header() {
  const [hidden, setHidden] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const menuBtnRef = useRef<HTMLButtonElement>(null);
  const [dialogRef, dialog] = useDialog();
  const titleId = useId();

  useEffect(() => {
    let lastY = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 8);
      if (open) {
        setHidden(false);
        lastY = y;
        return;
      }
      if (y > lastY && y > 96) setHidden(true);
      else setHidden(false);
      lastY = y;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [open]);

  useEffect(() => {
    if (open) dialog.open(menuBtnRef.current);
    else dialog.close();
  }, [open, dialog]);

  const closeMenu = () => {
    setOpen(false);
    queueMicrotask(() => menuBtnRef.current?.focus());
  };

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-50 bg-ivory/95 transition-transform duration-[var(--dur-ui)] ease-[var(--ease-out)]",
        scrolled && "backdrop-blur-sm",
        hidden && !open && "-translate-y-full",
      )}
      style={{ height: "var(--header-h)" }}
    >
      <div
        className={cn(
          "mx-auto flex h-full max-w-6xl items-center justify-between px-4 md:px-8",
          scrolled && "border-b border-hairline",
        )}
      >
        <a
          href="#main"
          className="inline-flex min-h-11 items-center rounded-[10px] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brick"
        >
          <Wordmark compact />
        </a>

        <nav className="hidden items-center gap-7 md:flex" aria-label="Primary">
          {nav.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="link-underline inline-flex min-h-11 items-center text-[15px] font-medium text-forest"
            >
              {item.label}
            </a>
          ))}
          <a
            href={callUrl()}
            className="btn-press btn-forest inline-flex min-h-12 items-center justify-center rounded-[10px] bg-forest px-5 text-[15px] font-medium text-ivory"
          >
            Call {business.phoneDisplay}
          </a>
        </nav>

        <div className="flex items-center gap-2 md:hidden">
          <a
            href={callUrl()}
            className="btn-press hidden min-h-11 items-center justify-center rounded-[10px] bg-forest px-4 text-[15px] font-medium text-ivory [@media(orientation:landscape)]:inline-flex"
          >
            Call
          </a>
          <button
            ref={menuBtnRef}
            type="button"
            className="btn-press inline-flex min-h-11 min-w-11 items-center justify-center rounded-[10px] border border-forest/30 text-forest"
            aria-expanded={open}
            aria-haspopup="dialog"
            onClick={() => setOpen((v) => !v)}
          >
            <span className="sr-only">{open ? "Close menu" : "Open menu"}</span>
            <span aria-hidden className="flex flex-col gap-1.5">
              <span
                className={cn(
                  "block h-px w-5 bg-forest transition-transform duration-[var(--dur-ui)]",
                  open && "translate-y-[3.5px] rotate-45",
                )}
              />
              <span
                className={cn(
                  "block h-px w-5 bg-forest transition-opacity duration-[var(--dur-ui)]",
                  open && "opacity-0",
                )}
              />
              <span
                className={cn(
                  "block h-px w-5 bg-forest transition-transform duration-[var(--dur-ui)]",
                  open && "-translate-y-[3.5px] -rotate-45",
                )}
              />
            </span>
          </button>
        </div>
      </div>

      {scrolled && (
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 top-full h-6"
          style={{
            background:
              "linear-gradient(to bottom, color-mix(in srgb, var(--ivory) 85%, transparent), transparent)",
            maskImage: "linear-gradient(to bottom, black, transparent)",
          }}
        />
      )}

      <dialog
        ref={dialogRef}
        className="fixed inset-0 z-[60] m-0 h-full max-h-none w-full max-w-none border-0 bg-ivory p-0 md:hidden"
        aria-labelledby={titleId}
        onCancel={(e) => {
          e.preventDefault();
          closeMenu();
        }}
        onClose={() => setOpen(false)}
      >
        <div className="flex h-full flex-col px-4 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-4">
          <div className="flex h-14 items-center justify-between">
            <p id={titleId} className="font-display text-[18px] text-forest">
              Menu
            </p>
            <button
              type="button"
              className="btn-press inline-flex min-h-11 min-w-11 items-center justify-center rounded-[10px] text-forest"
              onClick={closeMenu}
            >
              Close
            </button>
          </div>
          <nav className="mt-4 flex flex-1 flex-col gap-1" aria-label="Mobile">
            {nav.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="font-display inline-flex min-h-14 items-center border-b border-hairline text-[28px] font-medium tracking-[-0.02em] text-forest"
                onClick={closeMenu}
              >
                {item.label}
              </a>
            ))}
          </nav>
          <a
            href={callUrl()}
            className="btn-press btn-forest mt-6 inline-flex min-h-12 w-full items-center justify-center rounded-[10px] bg-forest text-[16px] font-medium text-ivory"
            onClick={closeMenu}
          >
            Call {business.phoneDisplay}
          </a>
        </div>
      </dialog>
    </header>
  );
}
