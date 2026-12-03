"use client";

import { useEffect, useState } from "react";
import { business, callUrl, primaryContactHref } from "@/lib/business";

const ENQUIRY = `Hello ${business.name}, I'd like to enquire about a journey from Delhi.`;

/**
 * Portrait phone only. Hidden over the hero. Hidden when trip-bar-on.
 * WhatsApp-first when enabled; otherwise SMS + Call.
 */
export function MobileStickyBar() {
  const [showBar, setShowBar] = useState(false);
  const [landscapeShort, setLandscapeShort] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia(
      "(orientation: landscape) and (max-height: 500px)",
    );
    const syncMq = () => setLandscapeShort(mq.matches);
    syncMq();
    mq.addEventListener("change", syncMq);

    const hero = document.getElementById("top");
    if (!hero) {
      queueMicrotask(() => {
        setShowBar(true);
        if (!mq.matches) {
          document.documentElement.classList.add("sticky-bar-ready");
        }
      });
      return () => mq.removeEventListener("change", syncMq);
    }
    const io = new IntersectionObserver(
      ([e]) => {
        const inView = e.isIntersecting;
        setShowBar(!inView);
        const ready = !inView && !mq.matches;
        document.documentElement.classList.toggle("sticky-bar-ready", ready);
      },
      { threshold: 0.15 },
    );
    io.observe(hero);
    return () => {
      io.disconnect();
      mq.removeEventListener("change", syncMq);
      document.documentElement.classList.remove("sticky-bar-ready");
    };
  }, []);

  const primary = primaryContactHref(ENQUIRY);

  if (!showBar || landscapeShort) return null;

  return (
    <div
      className="mobile-sticky-bar fixed inset-x-0 bottom-0 z-50 border-t border-forest/15 bg-ivory md:hidden"
      style={{
        paddingBottom: "env(safe-area-inset-bottom, 0px)",
        height: "calc(var(--bar-h) + env(safe-area-inset-bottom, 0px))",
      }}
      role="region"
      aria-label="Quick actions"
    >
      <div className="mx-auto flex h-16 max-w-lg items-center gap-2 px-3 sm:gap-3 sm:px-4">
        <a
          href={primary.href}
          {...(primary.kind === "whatsapp"
            ? { target: "_blank", rel: "noopener noreferrer" }
            : {})}
          className="btn-press btn-forest flex min-h-12 flex-1 items-center justify-center rounded-sm bg-forest text-[15px] font-medium text-ivory touch-manipulation sm:text-[16px]"
        >
          {primary.kind === "whatsapp" ? "WhatsApp" : "Message"}
        </a>
        <a
          href={callUrl()}
          className="btn-press flex min-h-12 flex-1 items-center justify-center rounded-sm border border-forest text-[15px] font-medium text-forest touch-manipulation sm:text-[16px]"
        >
          Call
        </a>
      </div>
    </div>
  );
}
