"use client";

import { useEffect, useState } from "react";
import { business } from "@/lib/business";

/** Tiny client island — keeps Hero itself a server component for LCP. */
export function DelhiClock() {
  const [time, setTime] = useState<string>("");

  useEffect(() => {
    const fmt = () =>
      new Intl.DateTimeFormat("en-IN", {
        timeZone: "Asia/Kolkata",
        hour: "numeric",
        minute: "2-digit",
        hour12: true,
      }).format(new Date());
    const tick = () => setTime(fmt());
    const boot = window.setTimeout(tick, 0);
    const id = window.setInterval(tick, 30_000);
    return () => {
      window.clearTimeout(boot);
      window.clearInterval(id);
    };
  }, []);

  return (
    <p className="font-label text-gold-deep">
      Delhi{time ? ` · ${time}` : ""} · {business.hours}
    </p>
  );
}
