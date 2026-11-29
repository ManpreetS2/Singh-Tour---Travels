"use client";

import { useEffect, useId, useRef, useState } from "react";
import { Wordmark } from "@/components/Wordmark";
import { MilestoneMark } from "@/components/icons/MilestoneMark";
import { ShirorekhaMark } from "@/components/icons/ShirorekhaMark";
import { PhoneIcon } from "@/components/icons/PhoneIcon";
import { business, callUrl } from "@/lib/business";
import { cn } from "@/lib/utils";

const nav = [
  { href: "#about", label: "About" },
  { href: "#destinations", label: "Destinations" },
  { href: "#services", label: "Services" },
  { href: "#routes", label: "Routes" },
  { href: "#plan", label: "Plan your journey" },
  { href: "#reviews", label: "Reviews" },
] as const;

export function Header() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [closing, setClosing] = useState(false);
  const menuBtnRef = useRef<HTMLButtonElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const titleId = useId();
  const lastFocus = useRef<HTMLElement | null>(null);

  // Sentinel IO — no scroll listener for nav colour
  useEffect(() => {
    const hero = document.getElementById("top");
    if (!hero) return;
    const s = document.createElement("div");
    s.setAttribute("aria-hidden", "true");
    s.style.cssText =
      "position:absolute;top:80px;height:1px;width:1px;pointer-events:none";
    hero.appendChild(s);
    const io = new IntersectionObserver(([e]) => {
      setScrolled(!e.isIntersecting);
    });
    io.observe(s);
    return () => {
      io.disconnect();
      s.remove();
    };
  }, []);

  const setPageInert = (on: boolean) => {
    const main = document.getElementById("main");
    if (main) main.inert = on;
  };

  const closeMenu = (focusTargetId?: string) => {
    setClosing(true);
    document.documentElement.classList.remove("menu-open");
    setPageInert(false);
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.setTimeout(
      () => {
        setOpen(false);
        setClosing(false);
        if (focusTargetId) {
          const el = document.getElementById(focusTargetId);
          if (el) {
            if (!el.hasAttribute("tabindex")) {
              el.setAttribute("tabindex", "-1");
            }
            el.focus({ preventScroll: true });
            return;
          }
        }
        (lastFocus.current ?? menuBtnRef.current)?.focus({ preventScroll: true });
      },
      reduced ? 150 : 260,
    );
  };

  const openMenu = () => {
    lastFocus.current = (document.activeElement as HTMLElement) ?? menuBtnRef.current;
    setClosing(false);
    setOpen(true);
    document.documentElement.classList.add("menu-open");
    setPageInert(true);
    queueMicrotask(() => closeBtnRef.current?.focus({ preventScroll: true }));
  };

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        closeMenu();
        return;
      }
      if (e.key !== "Tab" || !menuRef.current) return;
      const focusables = menuRef.current.querySelectorAll<HTMLElement>(
        'a[href],button:not([disabled])',
      );
      if (!focusables.length) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
    // closeMenu is stable enough for Escape; open gates the listener.
    // eslint-disable-next-line react-hooks/exhaustive-deps -- avoid rebinding on every render
  }, [open]);

  const overPhoto = !scrolled;

  return (
    <>
      <header
        className={cn(
          "fixed inset-x-0 top-0 z-50 pt-[env(safe-area-inset-top)] transition-[background-color,color,box-shadow] duration-[220ms] ease-[cubic-bezier(0.23,1,0.32,1)]",
          overPhoto
            ? "bg-transparent text-ivory"
            : "bg-[rgba(246,241,231,0.94)] text-forest shadow-[0_1px_0_rgba(31,59,45,0.12)] backdrop-blur-[10px]",
        )}
        data-state={overPhoto ? "top" : "scrolled"}
      >
        <div className="relative flex min-h-16 items-center justify-between gap-4 px-[max(1.5rem,env(safe-area-inset-left))] pr-[max(1.5rem,env(safe-area-inset-right))] lg:min-h-[76px]">
          <a
            href="#top"
            className="inline-flex min-h-11 items-center rounded-full focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-gold-light"
          >
            <Wordmark compact light={overPhoto} />
          </a>

          <nav
            className="absolute left-1/2 hidden -translate-x-1/2 items-center gap-0 lg:flex xl:gap-1"
            aria-label="Primary"
          >
            {nav.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className={cn(
                  "inline-flex min-h-11 items-center whitespace-nowrap rounded-full px-2.5 text-[14px] font-medium transition-colors duration-160 xl:px-3.5 xl:text-[15px]",
                  // About stays in the mobile menu; show in desktop nav only from xl
                  // so "Plan your journey" never wraps at 1024–1100.
                  item.href === "#about" && "hidden xl:inline-flex",
                  overPhoto
                    ? "hover:bg-ivory/14"
                    : "hover:bg-forest/8",
                )}
              >
                {item.label}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <a
              href={callUrl()}
              aria-label={`Call ${business.phoneDisplay}`}
              className={cn(
                "btn-press inline-flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-full border px-3 text-[15px] font-medium transition-colors duration-160 max-[399px]:px-0 lg:px-4",
                overPhoto
                  ? "border-ivory/45 hover:bg-ivory/14"
                  : "border-forest/28 hover:bg-forest/8",
              )}
            >
              <PhoneIcon />
              <span className="hidden lg:inline">{business.phoneDisplay}</span>
              <span className="hidden min-[400px]:inline lg:hidden">Call</span>
            </a>
            <button
              ref={menuBtnRef}
              type="button"
              className={cn(
                "btn-press inline-flex min-h-11 items-center gap-2 rounded-full border px-3 text-[15px] font-medium lg:hidden",
                overPhoto
                  ? "border-ivory/45 hover:bg-ivory/14"
                  : "border-forest/28",
              )}
              aria-expanded={open}
              aria-controls="site-menu"
              onClick={() => (open ? closeMenu() : openMenu())}
            >
              <svg
                className="h-5 w-5"
                aria-hidden
                viewBox="0 0 256 256"
                fill="currentColor"
              >
                <path d="M222,128a6,6,0,0,1-6,6H40a6,6,0,0,1,0-12H216A6,6,0,0,1,222,128ZM40,70H216a6,6,0,0,0,0-12H40a6,6,0,0,0,0,12ZM216,186H40a6,6,0,0,0,0,12H216a6,6,0,0,0,0-12Z" />
              </svg>
              <span>Menu</span>
            </button>
          </div>
        </div>
      </header>

      {/* Forest mobile menu */}
      <div
        id="site-menu"
        ref={menuRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        hidden={!open && !closing}
        className={cn(
          "menu-sheet fixed inset-0 z-[60] flex flex-col overflow-y-auto overscroll-contain bg-forest-deep text-ivory lg:hidden",
          "pt-[env(safe-area-inset-top)] pr-[max(1.5rem,env(safe-area-inset-right))] pb-[max(1.5rem,env(safe-area-inset-bottom))] pl-[max(1.5rem,env(safe-area-inset-left))]",
          open && !closing && "is-open",
          closing && "is-closing",
        )}
      >
        <div className="flex min-h-16 items-center justify-between">
          <a
            href="#top"
            className="inline-flex min-h-11 items-center gap-2.5"
            onClick={() => closeMenu("top")}
          >
            <MilestoneMark size={24} showHindi={false} />
            <span id={titleId} className="text-[17px] font-medium">
              {business.name}
            </span>
          </a>
          <button
            ref={closeBtnRef}
            type="button"
            className="btn-press inline-flex min-h-11 min-w-11 items-center justify-center rounded-full border border-current"
            aria-label="Close menu"
            onClick={() => closeMenu()}
          >
            <svg className="h-5 w-5" aria-hidden viewBox="0 0 256 256" fill="currentColor">
              <path d="M204.24,195.76a6,6,0,1,1-8.48,8.48L128,136.49,60.24,204.24a6,6,0,0,1-8.48-8.48L119.51,128,51.76,60.24a6,6,0,0,1,8.48-8.48L128,119.51l67.76-67.75a6,6,0,0,1,8.48,8.48L136.49,128Z" />
            </svg>
          </button>
        </div>

        <nav className="menu-stagger mt-7 flex flex-col" aria-label="Mobile" style={{ ["--i" as string]: 0 }}>
          {nav.map((item, i) => (
            <a
              key={item.href}
              href={item.href}
              className="font-display flex min-h-[60px] items-center border-b border-ivory/14 text-[32px] leading-[1.05] tracking-[-0.01em]"
              style={{
                fontStretch: "110%",
                fontWeight: 360,
                ["--i" as string]: i,
              }}
              onClick={() => closeMenu(item.href.slice(1))}
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div
          className="menu-stagger mt-7 grid gap-2.5 text-[16px] leading-relaxed"
          style={{ ["--i" as string]: 4 }}
        >
          <p className="m-0 text-[13px] font-medium tracking-[0.02em] text-gold-light">
            Call any time
          </p>
          <a
            href={callUrl()}
            className="font-display inline-flex min-h-12 items-center gap-2.5 text-[26px] tracking-[-0.01em]"
            style={{ fontStretch: "110%", fontWeight: 360 }}
            onClick={() => closeMenu()}
          >
            <PhoneIcon className="text-brick-light" />
            <span>{business.phoneDisplay}</span>
          </a>
          <p className="m-0 flex items-start gap-2.5 text-mist">
            <ClockIcon />
            <span>{business.hours}</span>
          </p>
          <address className="m-0 flex items-start gap-2.5 text-mist not-italic">
            <PinIcon />
            <span>
              1457, TC Camp, Tilak Nagar
              <br />
              Raghubir Nagar, Tagore Garden Extension
              <br />
              Delhi 110027
            </span>
          </address>
          <a
            href={business.googleMapsDirections}
            rel="noopener noreferrer"
            target="_blank"
            className="inline-flex min-h-11 items-center gap-1.5 text-[15px] font-medium underline underline-offset-4"
            onClick={() => closeMenu()}
          >
            Get directions
            <ArrowUpRight />
          </a>
        </div>

        <div className="menu-stagger mt-5" style={{ ["--i" as string]: 5 }}>
          <a
            href="#plan"
            className="btn-press inline-flex min-h-[52px] w-full items-center justify-center rounded-full bg-ivory text-[16px] font-medium text-forest"
            onClick={() => closeMenu("plan")}
          >
            Plan your journey
          </a>
        </div>

        <div
          className="menu-stagger mt-auto flex items-end justify-between gap-4 pt-8"
          style={{ ["--i" as string]: 6 }}
        >
          <ShirorekhaMark inverted className="opacity-90" />
          <span className="text-[12px] font-medium opacity-85">Concept demo</span>
        </div>
      </div>
    </>
  );
}

function ClockIcon() {
  return (
    <svg className="mt-0.5 h-5 w-5 shrink-0" aria-hidden viewBox="0 0 256 256" fill="currentColor">
      <path d="M128,26A102,102,0,1,0,230,128,102.12,102.12,0,0,0,128,26Zm0,192a90,90,0,1,1,90-90A90.1,90.1,0,0,1,128,218Zm62-90a6,6,0,0,1-6,6H128a6,6,0,0,1-6-6V72a6,6,0,0,1,12,0v50h50A6,6,0,0,1,190,128Z" />
    </svg>
  );
}

function PinIcon() {
  return (
    <svg className="mt-0.5 h-5 w-5 shrink-0" aria-hidden viewBox="0 0 256 256" fill="currentColor">
      <path d="M128,66a38,38,0,1,0,38,38A38,38,0,0,0,128,66Zm0,64a26,26,0,1,1,26-26A26,26,0,0,1,128,130Zm0-112a86.1,86.1,0,0,0-86,86c0,30.91,14.34,63.74,41.47,94.94a252.32,252.32,0,0,0,41.09,38,6,6,0,0,0,6.88,0,252.32,252.32,0,0,0,41.09-38c27.13-31.2,41.47-64,41.47-94.94A86.1,86.1,0,0,0,128,18Zm0,206.51C113,212.93,54,163.62,54,104a74,74,0,0,1,148,0C202,163.62,143,212.93,128,224.51Z" />
    </svg>
  );
}

function ArrowUpRight() {
  return (
    <svg className="h-5 w-5" aria-hidden viewBox="0 0 256 256" fill="currentColor">
      <path d="M198,64V168a6,6,0,0,1-12,0V78.48L68.24,196.24a6,6,0,0,1-8.48-8.48L177.52,70H88a6,6,0,0,1,0-12H192A6,6,0,0,1,198,64Z" />
    </svg>
  );
}
