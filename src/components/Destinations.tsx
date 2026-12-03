"use client";

import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type FormEvent,
  type MouseEvent as ReactMouseEvent,
} from "react";
import {
  COLLECTIONS,
  collectionCount,
  getPlace,
  places,
  regions,
  SIZES_INDEX,
  SIZES_STAGE_DESK,
  srcset4x5,
  srcsetStageDesktop,
  srcsetStageMobile,
  type Pref,
  type Place,
} from "@/lib/destinations";
import {
  addCustomDestination,
  customList,
  DEFAULT_PIN,
  removeCustomDestination,
  removePlace,
  togglePlace,
  usePlanner,
} from "@/lib/planner-store";
import { callUrl } from "@/lib/business";

type LayoutSize = "l" | "m" | "o" | "w";

type LayoutItem = {
  place: Place;
  size: LayoutSize;
  flip: boolean;
};

function prefersReducedMotion() {
  return (
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

function layoutForVisible(visible: Place[]): Map<string, LayoutItem> {
  const byRegion = new Map<string, Place[]>();
  for (const p of visible) {
    const list = byRegion.get(p.regionId) ?? [];
    list.push(p);
    byRegion.set(p.regionId, list);
  }
  const out = new Map<string, LayoutItem>();
  let vr = 0;
  for (const r of regions) {
    const it = byRegion.get(r.id);
    if (!it?.length) continue;
    const n = it.length;
    it.forEach((place, i) => {
      let size: LayoutSize;
      let flip: boolean;
      if (n === 1) {
        size = "w";
        flip = vr % 2 === 1;
      } else {
        const p = Math.floor(i / 2);
        flip = (vr + p) % 2 === 1;
        size =
          i === n - 1 && n % 2 === 1
            ? "o"
            : i % 2 === 0
              ? flip
                ? "m"
                : "l"
              : flip
                ? "l"
                : "m";
      }
      out.set(place.id, { place, size, flip });
    });
    vr++;
  }
  return out;
}

function pad(n: number) {
  return (n < 10 ? "0" : "") + n;
}

function plural(n: number) {
  return n + (n === 1 ? " place" : " places");
}

function DeferredPicture({
  className,
  avg,
  sources,
  img,
  observeKey,
}: {
  className?: string;
  avg: string;
  sources: {
    media?: string;
    type: string;
    srcset: string;
    sizes: string;
  }[];
  img: { src: string; width: number; height: number; alt: string };
  observeKey?: string;
}) {
  const figRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const fig = figRef.current;
    if (!fig) return;

    const swap = () => {
      fig.querySelectorAll("source[data-srcset]").forEach((el) => {
        const s = el as HTMLSourceElement;
        s.srcset = s.dataset.srcset!;
        s.removeAttribute("data-srcset");
      });
      fig.querySelectorAll("img[data-src]").forEach((el) => {
        const i = el as HTMLImageElement;
        i.src = i.dataset.src!;
        i.removeAttribute("data-src");
      });
    };

    const arm = () => {
      if (!("IntersectionObserver" in window)) {
        swap();
        return;
      }
      const io = new IntersectionObserver(
        (entries) => {
          for (const e of entries) {
            if (e.isIntersecting) {
              swap();
              io.unobserve(e.target);
            }
          }
        },
        { rootMargin: "200px 0px" },
      );
      io.observe(fig);
      return () => io.disconnect();
    };

    if (document.readyState === "complete") return arm();
    const onLoad = () => arm();
    window.addEventListener("load", onLoad);
    return () => window.removeEventListener("load", onLoad);
  }, [observeKey]);

  return (
    <figure
      ref={figRef as React.RefObject<HTMLElement>}
      className={className}
      style={{ ["--avg" as string]: avg }}
    >
      <picture>
        {sources.map((s, i) => (
          <source
            key={i}
            media={s.media}
            type={s.type}
            data-srcset={s.srcset}
            sizes={s.sizes}
          />
        ))}
        <img
          data-src={img.src}
          width={img.width}
          height={img.height}
          alt={img.alt}
          decoding="async"
        />
      </picture>
    </figure>
  );
}

function AddSeal({
  place,
  pressed,
  onToggle,
}: {
  place: Place;
  pressed: boolean;
  onToggle: () => void;
}) {
  return (
    <button
      type="button"
      className="c3-add"
      data-add={place.id}
      aria-pressed={pressed}
      onClick={(e) => {
        e.stopPropagation();
        onToggle();
      }}
    >
      <span className="c3-dot" aria-hidden>
        <svg className="c3-ic c3-ic-pls" viewBox="0 0 24 24" focusable="false">
          <path
            d="M12 6.5v11M6.5 12h11"
            stroke="currentColor"
            strokeWidth="1.7"
            fill="none"
            strokeLinecap="round"
          />
        </svg>
        <svg className="c3-ic c3-ic-chk" viewBox="0 0 24 24" focusable="false">
          <path
            pathLength={1}
            d="M6 12.6l3.9 3.9L18 8.4"
            stroke="currentColor"
            strokeWidth="1.9"
            fill="none"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </span>
      <span className="add-off">
        Add <span className="sr-only">{place.name} </span>to trip
      </span>
      <span className="add-on">
        In your trip<span className="sr-only">: {place.name}</span>
      </span>
    </button>
  );
}

function StageAdd({
  place,
  pressed,
  onToggle,
}: {
  place: Place;
  pressed: boolean;
  onToggle: () => void;
}) {
  return (
    <button
      type="button"
      className="add4 add-main"
      data-add={place.id}
      aria-pressed={pressed}
      onClick={onToggle}
    >
      <span className="add-off">
        <svg className="ic4" aria-hidden viewBox="0 0 24 24" focusable="false">
          <path
            d="M12 5v14M5 12h14"
            stroke="currentColor"
            strokeWidth="1.8"
            fill="none"
            strokeLinecap="round"
          />
        </svg>
        <span className="lbl">
          Add <span className="sr-only">{place.name} </span>to trip
        </span>
      </span>
      <span className="add-on">
        <svg className="ic4" aria-hidden viewBox="0 0 24 24" focusable="false">
          <path
            d="M5 12.5l4.2 4.2L19 7"
            stroke="currentColor"
            strokeWidth="1.8"
            fill="none"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
        <span className="lbl">
          In your trip<span className="sr-only">: {place.name}</span>
        </span>
      </span>
    </button>
  );
}

export function Destinations() {
  const { state } = usePlanner();
  const [pinnedId, setPinnedId] = useState(DEFAULT_PIN);
  const [pref, setPref] = useState<Pref | "all">("all");
  const [status, setStatus] = useState("");
  const [filterStatus, setFilterStatus] = useState("");
  const [customErr, setCustomErr] = useState("");
  const [customInvalid, setCustomInvalid] = useState(false);
  const [barOn, setBarOn] = useState(false);
  const [armed, setArmed] = useState(false);
  const sectionRef = useRef<HTMLElement>(null);
  const figRef = useRef<HTMLElement>(null);
  const detailRef = useRef<HTMLDivElement>(null);
  const trayRef = useRef<HTMLDivElement>(null);
  const indexRef = useRef<HTMLDivElement>(null);
  const customInputRef = useRef<HTMLInputElement>(null);
  const statusTimer = useRef<number>(0);
  const stageGen = useRef(0);
  const baseId = useId();

  const pinned = getPlace(pinnedId) ?? getPlace(DEFAULT_PIN)!;
  const inTrip = new Set(state.placeIds);
  const customs = customList(state.customDestination);
  const tripCount = state.placeIds.length + customs.length;

  const visiblePlaces =
    pref === "all"
      ? regions.flatMap((r) =>
          r.placeIds.map((id) => getPlace(id)!).filter(Boolean),
        )
      : regions.flatMap((r) =>
          r.placeIds
            .map((id) => getPlace(id)!)
            .filter((p) => p && p.prefs.includes(pref as Pref)),
        );

  const layouts = layoutForVisible(visiblePlaces);
  const visibleIds = visiblePlaces.map((p) => p.id);
  const counterIndex = Math.max(0, visibleIds.indexOf(pinnedId));

  const announce = useCallback((msg: string) => {
    window.clearTimeout(statusTimer.current);
    setStatus("");
    statusTimer.current = window.setTimeout(() => setStatus(msg), 30);
  }, []);

  /* No S4 bytes before hero load; arm only after load + section near viewport */
  useEffect(() => {
    const sec = sectionRef.current;
    if (!sec) return;
    let io: IntersectionObserver | null = null;
    const watch = () => {
      if (!("IntersectionObserver" in window)) {
        setArmed(true);
        return;
      }
      io = new IntersectionObserver(
        (entries) => {
          if (entries.some((e) => e.isIntersecting)) {
            setArmed(true);
            io?.disconnect();
          }
        },
        { rootMargin: "200px 0px" },
      );
      io.observe(sec);
    };
    if (document.readyState === "complete") watch();
    else {
      window.addEventListener("load", watch);
      return () => {
        window.removeEventListener("load", watch);
        io?.disconnect();
      };
    }
    return () => io?.disconnect();
  }, []);

  /* Mobile trip bar: show while index visible and tray not.
   * Padding for the bar is reserved in CSS so toggling visibility cannot
   * change document height (avoids scroll anchoring jumps).
   * Coordinates with Call/SMS via html.trip-bar-on (one bottom chrome). */
  useEffect(() => {
    const idx = indexRef.current;
    const tray = trayRef.current;
    if (!idx || !tray || !("IntersectionObserver" in window)) return;
    let inIdx = false;
    let inTray = false;
    let raf = 0;
    const upd = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const next = inIdx && !inTray && window.innerWidth < 1024;
        setBarOn((prev) => (prev === next ? prev : next));
      });
    };
    const io = new IntersectionObserver(
      (es) => {
        for (const e of es) {
          if (e.target === idx) inIdx = e.isIntersecting;
          else inTray = e.isIntersecting;
        }
        upd();
      },
      { rootMargin: "0px 0px -80px 0px" },
    );
    const io2 = new IntersectionObserver(
      (es) => {
        for (const e of es) inTray = e.isIntersecting;
        upd();
      },
      { threshold: 0.15 },
    );
    io.observe(idx);
    io2.observe(tray);
    const onResize = () => upd();
    window.addEventListener("resize", onResize);
    return () => {
      document.documentElement.classList.remove("trip-bar-on");
      cancelAnimationFrame(raf);
      io.disconnect();
      io2.disconnect();
      window.removeEventListener("resize", onResize);
    };
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle("trip-bar-on", barOn);
    return () => document.documentElement.classList.remove("trip-bar-on");
  }, [barOn]);

  const swapStage = useCallback(
    async (place: Place) => {
      const fig = figRef.current;
      if (!fig || !armed) return;
      const gen = ++stageGen.current;
      fig.style.setProperty("--avg", place.avg);
      fig.dataset.pid = place.id;

      const pic = document.createElement("picture");
      const mkSource = (
        media: string | null,
        type: string,
        srcset: string,
        sizes: string,
      ) => {
        const s = document.createElement("source");
        if (media) s.media = media;
        s.type = type;
        s.srcset = srcset;
        s.sizes = sizes;
        return s;
      };
      pic.appendChild(
        mkSource(
          "(min-width: 1024px)",
          "image/avif",
          srcsetStageDesktop(place.id, "avif"),
          SIZES_STAGE_DESK,
        ),
      );
      pic.appendChild(
        mkSource(
          "(min-width: 1024px)",
          "image/webp",
          srcsetStageDesktop(place.id, "webp"),
          SIZES_STAGE_DESK,
        ),
      );
      pic.appendChild(
        mkSource(null, "image/avif", srcsetStageMobile(place.id, "avif"), "100vw"),
      );
      pic.appendChild(
        mkSource(null, "image/webp", srcsetStageMobile(place.id, "webp"), "100vw"),
      );
      const img = document.createElement("img");
      img.src = `/images/destinations/${place.id}-4x5-480.webp`;
      img.width = 1200;
      img.height = 1500;
      img.alt = place.alt;
      img.decoding = "async";
      pic.appendChild(img);
      pic.style.position = "absolute";
      pic.style.inset = "0";
      const old = Array.from(fig.querySelectorAll("picture"));
      fig.appendChild(pic);

      try {
        if (img.decode) await img.decode();
      } catch {
        /* ignore decode errors */
      }
      if (gen !== stageGen.current) {
        pic.remove();
        return;
      }

      const done = () => {
        old.forEach((o) => {
          o.getAnimations?.().forEach((a) => a.cancel());
          o.remove();
        });
        pic.style.position = "";
        pic.style.inset = "";
      };

      if (prefersReducedMotion() || !pic.animate) {
        done();
        return;
      }
      const ease = "cubic-bezier(.22,1,.36,1)";
      old.forEach((o) => {
        o.animate([{ opacity: 1 }, { opacity: 0 }], {
          duration: 600,
          easing: "ease-out",
          fill: "forwards",
        });
      });
      pic.animate([{ opacity: 0 }, { opacity: 1 }], {
        duration: 700,
        easing: "ease-out",
      });
      img.animate([{ transform: "scale(1.06)" }, { transform: "scale(1)" }], {
        duration: 1100,
        easing: ease,
      });
      window.setTimeout(done, 720);
    },
    [armed],
  );

  const pin = useCallback(
    (id: string, opts?: { animateText?: boolean }) => {
      const place = getPlace(id);
      if (!place) return;
      const same = pinnedId === id;
      setPinnedId(id);
      if (!same) {
        void swapStage(place);
        if (opts?.animateText !== false && !prefersReducedMotion()) {
          const nameEl = detailRef.current?.querySelector(`.c2-detail-copy [data-place="${id}"] .c2-name-in`);
          const descEl = detailRef.current?.querySelector(`.c2-detail-copy [data-place="${id}"] .c2-d`);
          const ease = "cubic-bezier(.22,1,.36,1)";
          nameEl?.animate?.(
            [
              { transform: "translateY(70%)", opacity: 0 },
              { transform: "none", opacity: 1 },
            ],
            { duration: 560, easing: ease },
          );
          descEl?.animate?.(
            [
              { opacity: 0, transform: "translateY(6px)" },
              { opacity: 1, transform: "none" },
            ],
            { duration: 360, delay: 90, easing: ease, fill: "backwards" },
          );
        }
      }
      // PM decision: pin in place — no auto-scroll to stage.
    },
    [pinnedId, swapStage],
  );

  const applyPref = (next: Pref | "all") => {
    setPref(next);
    const label =
      COLLECTIONS.find((c) => c.id === next)?.label ?? "All places";
    const nextVisible =
      next === "all"
        ? regions.flatMap((r) =>
            r.placeIds.map((id) => getPlace(id)!).filter(Boolean),
          )
        : regions.flatMap((r) =>
            r.placeIds
              .map((id) => getPlace(id)!)
              .filter((p) => p && p.prefs.includes(next as Pref)),
          );
    const ids = nextVisible.map((p) => p.id);
    const n = ids.length;
    setFilterStatus(`Showing ${n} places: ${label}.`);
    if (ids.length && !ids.includes(pinnedId)) {
      pin(ids[0], { animateText: true });
    }
  };

  const onTogglePlace = (id: string) => {
    const r = togglePlace(id, "destinations");
    const name = getPlace(id)?.name ?? id;
    const afterPlaces =
      r.action === "add"
        ? state.placeIds.length + 1
        : r.action === "remove"
          ? state.placeIds.length - 1
          : state.placeIds.length;
    const n = plural(Math.max(0, afterPlaces) + customs.length);
    if (r.action === "add")
      announce(`${name} added to your trip planner. ${n} in your trip.`);
    else if (r.action === "remove")
      announce(`${name} removed from your trip planner. ${n} in your trip.`);
    else if (r.action === "noop") announce(`${name} is already in your trip.`);
  };

  const onCustomSubmit = (e: FormEvent) => {
    e.preventDefault();
    const inp = customInputRef.current;
    if (!inp) return;
    const r = addCustomDestination(inp.value, "destinations");
    if (r.action === "rejected" || (r.action === "full" && r.msg)) {
      setCustomInvalid(true);
      setCustomErr(r.msg || "Your list of places is full. Remove one first.");
      inp.focus();
      return;
    }
    if (r.action === "full") {
      setCustomInvalid(true);
      setCustomErr("Your list of places is full. Remove one first.");
      return;
    }
    inp.value = "";
    setCustomInvalid(false);
    setCustomErr("");
    const after =
      r.mapped && r.action === "add"
        ? state.placeIds.length + 1 + customs.length
        : r.action === "add"
          ? state.placeIds.length + customs.length + 1
          : state.placeIds.length + customs.length;
    if (r.mapped && r.typed) {
      const name = getPlace(r.mapped)?.name ?? r.mapped;
      if (r.action === "noop") {
        announce(`“${r.typed}” is ${name}, which is already in your trip.`);
      } else {
        announce(
          `“${r.typed}” is ${name}: added to your trip planner. ${plural(after)} in your trip.`,
        );
      }
    } else if (r.action === "add") {
      announce(
        `“${r.value}” added to your trip planner. ${plural(after)} in your trip.`,
      );
    } else if (r.action === "noop") {
      announce(`“${r.value}” is already in your trip.`);
    }
  };

  const step = (delta: number) => {
    if (!visibleIds.length) return;
    const i = visibleIds.indexOf(pinnedId);
    const next =
      visibleIds[(i + delta + visibleIds.length) % visibleIds.length];
    pin(next);
  };

  const onIndexPick = (id: string) => {
    pin(id);
  };

  const scrollToTray = (e: ReactMouseEvent) => {
    e.preventDefault();
    trayRef.current?.scrollIntoView({
      behavior: prefersReducedMotion() ? "auto" : "smooth",
      block: "start",
    });
    trayRef.current?.focus({ preventScroll: true });
  };

  const scrollToPlan = (e: ReactMouseEvent) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault();
    const plan = document.getElementById("plan");
    const heading = document.getElementById("plan-heading");
    plan?.scrollIntoView({
      behavior: prefersReducedMotion() ? "auto" : "smooth",
      block: "start",
    });
    heading?.focus({ preventScroll: true });
  };

  const removeFromTray = (
    kind: "place" | "custom",
    value: string,
    btn: HTMLButtonElement,
  ) => {
    const list = btn.closest("ul");
    const buttons = list
      ? Array.from(list.querySelectorAll("button"))
      : [];
    const i = buttons.indexOf(btn);
    if (kind === "place") {
      const name = getPlace(value)?.name ?? value;
      removePlace(value, "destinations");
      announce(
        `${name} removed from your trip planner. ${plural(Math.max(0, tripCount - 1))} in your trip.`,
      );
    } else {
      removeCustomDestination(value, "destinations");
      announce(
        `“${value}” removed from your trip planner. ${plural(Math.max(0, tripCount - 1))} in your trip.`,
      );
    }
    requestAnimationFrame(() => {
      const left = list
        ? Array.from(list.querySelectorAll("button"))
        : [];
      const t = left[Math.min(i, left.length - 1)] as HTMLButtonElement | undefined;
      (t ?? customInputRef.current)?.focus({ preventScroll: true });
    });
  };

  const stageSources = [
    {
      media: "(min-width: 1024px)",
      type: "image/avif",
      srcset: srcsetStageDesktop(pinned.id, "avif"),
      sizes: SIZES_STAGE_DESK,
    },
    {
      media: "(min-width: 1024px)",
      type: "image/webp",
      srcset: srcsetStageDesktop(pinned.id, "webp"),
      sizes: SIZES_STAGE_DESK,
    },
    {
      type: "image/avif",
      srcset: srcsetStageMobile(pinned.id, "avif"),
      sizes: "100vw",
    },
    {
      type: "image/webp",
      srcset: srcsetStageMobile(pinned.id, "webp"),
      sizes: "100vw",
    },
  ];

  return (
    <section
      ref={sectionRef}
      id="destinations"
      className="s4 s4c2 s4c3"
      aria-labelledby="dest-h"
    >
      <div className="c2-top">
        <div className="c2-stage" data-stage-wrap>
          <figure
            ref={figRef as React.RefObject<HTMLElement>}
            className="ph4 defer4 c2-fig"
            style={{ ["--avg" as string]: pinned.avg }}
            data-pid={pinned.id}
          >
            <picture>
              {stageSources.map((s, i) => (
                <source
                  key={i}
                  media={s.media}
                  type={s.type}
                  data-srcset={armed ? undefined : s.srcset}
                  srcSet={armed ? s.srcset : undefined}
                  sizes={s.sizes}
                />
              ))}
              <img
                data-src={
                  armed
                    ? undefined
                    : `/images/destinations/${pinned.id}-4x5-480.webp`
                }
                src={
                  armed
                    ? `/images/destinations/${pinned.id}-4x5-480.webp`
                    : undefined
                }
                width={1200}
                height={1500}
                alt={pinned.alt}
                decoding="async"
              />
            </picture>
          </figure>
          <div className="c2-cap" aria-hidden="true">
            <span className="c2-cap-r">{pinned.region}</span>
            <span className="c2-cap-n">{pinned.name}</span>
          </div>
          <div className="c2-mnav">
            <button
              type="button"
              className="c2-arrow"
              aria-label="Previous place"
              onClick={() => step(-1)}
            >
              <svg className="ic4" aria-hidden viewBox="0 0 24 24">
                <path
                  d="M19 12H6M11 6l-6 6 6 6"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  fill="none"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>
            <span className="c2-count" aria-hidden>
              {pad(counterIndex + 1)} / {pad(visibleIds.length || 12)}
            </span>
            <button
              type="button"
              className="c2-arrow"
              aria-label="Next place"
              onClick={() => step(1)}
            >
              <svg className="ic4" aria-hidden viewBox="0 0 24 24">
                <path
                  d="M5 12h13M13 6l6 6-6 6"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  fill="none"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>
          </div>
        </div>

        <div className="c2-side">
          <div className="c2-head">
            <p className="s4-eyebrow">Destinations</p>
            <h2 id="dest-h" className="c2-h2">
              See it first. Then add it.
            </h2>
            <p className="c2-lede">
              An editorial collection of places people travel to from Delhi.
              Open a photograph, add several to your trip, or name somewhere we
              have not shown.
            </p>
          </div>
          <div
            className="c2-detail"
            id="c2-detail"
            tabIndex={-1}
            ref={detailRef}
          >
            <div className="c2-detail-copy">
              {places.map((place) => (
                <div key={place.id} data-place={place.id} inert={place.id !== pinned.id}>
                  <p className="c2-r">{place.region}</p>
                  <h3 className="c2-name">
                    <span className="c2-name-in">{place.name}</span>
                  </h3>
                  <p className="c2-d">{place.sentence}</p>
                </div>
              ))}
            </div>
            <div className="c2-add">
              <StageAdd
                place={pinned}
                pressed={inTrip.has(pinned.id)}
                onToggle={() => onTogglePlace(pinned.id)}
              />
            </div>
          </div>
          <div className="c2-foot">
            <div className="c2-dnav">
              <button
                type="button"
                className="c2-arrow"
                aria-label="Previous place"
                onClick={() => step(-1)}
              >
                <svg className="ic4" aria-hidden viewBox="0 0 24 24">
                  <path
                    d="M19 12H6M11 6l-6 6 6 6"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    fill="none"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </button>
              <span className="c2-count" aria-hidden>
                {pad(counterIndex + 1)} / {pad(visibleIds.length || 12)}
              </span>
              <button
                type="button"
                className="c2-arrow"
                aria-label="Next place"
                onClick={() => step(1)}
              >
                <svg className="ic4" aria-hidden viewBox="0 0 24 24">
                  <path
                    d="M5 12h13M13 6l6 6-6 6"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    fill="none"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </button>
            </div>
            <p className="credit4">
              Photo:{" "}
              <a
                href={pinned.creditUrl}
                rel="noopener noreferrer"
                target="_blank"
              >
                {pinned.credit}
                <span className="sr-only"> (opens Wikimedia Commons)</span>
              </a>
              , {pinned.license}
            </p>
          </div>
        </div>
      </div>

      <div className="s4-wrap c2-low c3-low">
        <div className="c2-index c3-index" ref={indexRef}>
          <div className="c3-ih">
            <h3 className="c3-ihh" id="c2-ih">
              All twelve places
            </h3>
            <fieldset className="c3-coll">
              <legend className="c3-leg">Collections</legend>
              <div className="c3-cs">
                {COLLECTIONS.map((c) => (
                  <label key={c.id} className="c3-c">
                    <input
                      type="radio"
                      name={`${baseId}-pref`}
                      value={c.id}
                      checked={pref === c.id}
                      onChange={() => applyPref(c.id)}
                    />
                    <span className="c3-cl">
                      <span className="c3-ct">{c.label}</span>
                      <span className="c3-cn">
                        {collectionCount(c.id)}
                        <span className="sr-only"> places</span>
                      </span>
                    </span>
                  </label>
                ))}
              </div>
            </fieldset>
          </div>
          <p className="sr-only" aria-live="polite">
            {filterStatus}
          </p>

          <ul className="c3-groups" aria-labelledby="c2-ih">
            {regions.map((region) => {
              const regionPlaces = region.placeIds
                .map((id) => layouts.get(id))
                .filter(Boolean) as LayoutItem[];
              if (!regionPlaces.length) return null;
              return (
                <li key={region.id} className="c3-g" data-region={region.id}>
                  <h3 className="c3-gh">
                    <span>{region.label}</span>
                  </h3>
                  <ul className="c3-row">
                    {regionPlaces.map(({ place, size, flip }) => (
                      <li
                        key={place.id}
                        className={`c3-i is-${size}${flip ? " flip" : ""}${
                          inTrip.has(place.id) ? " in-trip" : ""
                        }`}
                        data-place={place.id}
                      >
                        <button
                          type="button"
                          className="c3-pick"
                          aria-pressed={pinnedId === place.id}
                          aria-label={`Show ${place.name} in the large photograph`}
                          aria-describedby={`d3-${place.id}`}
                          onClick={() => onIndexPick(place.id)}
                        >
                          <DeferredPicture
                            className="ph4 defer4 c3-ph"
                            avg={place.avg}
                            observeKey={`${place.id}-${size}-${pref}`}
                            sources={[
                              {
                                type: "image/avif",
                                srcset: srcset4x5(place.id, "avif"),
                                sizes: SIZES_INDEX[size],
                              },
                              {
                                type: "image/webp",
                                srcset: srcset4x5(place.id, "webp"),
                                sizes: SIZES_INDEX[size],
                              },
                            ]}
                            img={{
                              src: `/images/destinations/${place.id}-4x5-400.webp`,
                              width: 828,
                              height: 1035,
                              alt: "",
                            }}
                          />
                        </button>
                        <div className="c3-cap">
                          <h4
                            className="c3-n"
                            onClick={() => onIndexPick(place.id)}
                            onKeyDown={(e) => {
                              if (e.key === "Enter" || e.key === " ") {
                                e.preventDefault();
                                onIndexPick(place.id);
                              }
                            }}
                          >
                            {place.name}
                          </h4>
                          <p
                            className="c3-d"
                            id={`d3-${place.id}`}
                            onClick={() => onIndexPick(place.id)}
                          >
                            {place.descriptor}
                          </p>
                          <AddSeal
                            place={place}
                            pressed={inTrip.has(place.id)}
                            onToggle={() => onTogglePlace(place.id)}
                          />
                        </div>
                      </li>
                    ))}
                  </ul>
                </li>
              );
            })}
          </ul>
        </div>

        <div
          className="s4-trip s4c2-trip c3-tray"
          id="c2-tray"
          tabIndex={-1}
          ref={trayRef}
          data-tray-wrap
        >
          <div className="trip-h">
            <h3 id="trip-h">Your trip</h3>
            <span className="trip-n">{plural(tripCount)}</span>
          </div>
          <ul className="trip-list" aria-labelledby="trip-h">
            {state.placeIds.map((id) => {
              const p = getPlace(id);
              if (!p) return null;
              return (
                <li key={id}>
                  <span>{p.name}</span>
                  <button
                    type="button"
                    aria-label={`Remove ${p.name} from my trip`}
                    onClick={(e) =>
                      removeFromTray("place", id, e.currentTarget)
                    }
                  >
                    <svg className="ic4" aria-hidden viewBox="0 0 24 24">
                      <path
                        d="M7 7l10 10M17 7L7 17"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        fill="none"
                        strokeLinecap="round"
                      />
                    </svg>
                  </button>
                </li>
              );
            })}
            {customs.map((t) => (
              <li key={t} className="own">
                <span>{t}</span>
                <span className="own-tag">your own</span>
                <button
                  type="button"
                  aria-label={`Remove ${t} from my trip`}
                  onClick={(e) =>
                    removeFromTray("custom", t, e.currentTarget)
                  }
                >
                  <svg className="ic4" aria-hidden viewBox="0 0 24 24">
                    <path
                      d="M7 7l10 10M17 7L7 17"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      fill="none"
                      strokeLinecap="round"
                    />
                  </svg>
                </button>
              </li>
            ))}
          </ul>
          {tripCount === 0 && (
            <p className="trip-empty">
              Nothing added yet. Add places from the photographs, or type your
              own.
            </p>
          )}
          <form className="custom4" onSubmit={onCustomSubmit} noValidate>
            <label htmlFor={`${baseId}-cust`}>Somewhere else?</label>
            <div className="custom4-row">
              <input
                id={`${baseId}-cust`}
                ref={customInputRef}
                name="place"
                type="text"
                inputMode="text"
                autoComplete="off"
                maxLength={60}
                placeholder="Type a place, e.g. Mussoorie"
                aria-invalid={customInvalid || undefined}
                aria-describedby={`${baseId}-help ${baseId}-err`}
                onChange={() => {
                  if (customInvalid) {
                    setCustomInvalid(false);
                    setCustomErr("");
                  }
                }}
              />
              <button type="submit" className="btn4">
                Add
              </button>
            </div>
            <p className="custom4-help" id={`${baseId}-help`}>
              One place at a time, up to 40 characters. We will tell you if we
              can arrange it.
            </p>
            <p className="custom4-err" id={`${baseId}-err`}>
              {customErr}
            </p>
          </form>
          <p className="s4-status" role="status" aria-live="polite">
            {status}
          </p>
          <a className="tlink4" href="#plan" onClick={scrollToPlan}>
            Review in trip planner{" "}
            <svg className="ic4" aria-hidden viewBox="0 0 24 24">
              <path
                d="M5 12h13M13 6l6 6-6 6"
                stroke="currentColor"
                strokeWidth="1.6"
                fill="none"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </a>
        </div>
      </div>

      <div className="c2-bar" hidden={!barOn} role="region" aria-label="Trip actions">
        <div className="c2-bar-in">
          <p className="c2-bar-t">
            <span>Your trip</span>{" "}
            <span className="c2-bar-n">{plural(tripCount)}</span>
          </p>
          <div className="c2-bar-actions">
            <a className="c2-bar-call" href={callUrl()}>
              Call
            </a>
            <a className="c2-bar-b" href="#c2-tray" onClick={scrollToTray}>
              Review trip
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
