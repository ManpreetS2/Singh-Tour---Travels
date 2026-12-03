"use client";

import {
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
} from "react";
import { NorthMapSvg, type RoutePathId } from "@/components/NorthMapSvg";
import { getPlace, routes, type RouteId } from "@/lib/destinations";
import { addPlace, usePlanner } from "@/lib/planner-store";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";
import { cn } from "@/lib/utils";

const ROUTE_IDS = routes.map((r) => r.id) as RoutePathId[];

/** Place ids on each illustrative corridor — no fabricated timing or distance. */
const ROUTE_PLACE_IDS: Record<RouteId, string[]> = {
  triangle: ["delhi", "agra", "jaipur"],
  amritsar: ["amritsar"],
  himalaya: ["shimla", "manali", "ladakh"],
  ganga: ["haridwar", "rishikesh", "kedarnath"],
  kashmir: ["vaishno-devi", "srinagar"],
};

/**
 * S5 Atlas — editorial interactive route explorer.
 * Selection-driven path drawing only. No ScrollTrigger, no pinned scrubbing.
 */
export function RoutesMap() {
  const sectionRef = useRef<HTMLElement>(null);
  const { state } = usePlanner();
  const reduced = usePrefersReducedMotion();
  const baseId = useId();
  const [active, setActive] = useState<RoutePathId>("triangle");
  const [status, setStatus] = useState("");
  const statusTimer = useRef(0);
  const pendingFocus = useRef(false);

  const activeRoute = routes.find((r) => r.id === active) ?? routes[0];
  const placeIds = ROUTE_PLACE_IDS[activeRoute.id];
  const litPlaces = useMemo(
    () => [
      "delhi",
      ...placeIds.map((id) =>
        id === "ladakh" ? "leh" : id === "vaishno-devi" ? "katra" : id,
      ),
    ],
    [placeIds],
  );

  const inTrip = new Set(state.placeIds);
  const missing = placeIds.filter((id) => !inTrip.has(id));

  const announce = useCallback((msg: string) => {
    window.clearTimeout(statusTimer.current);
    setStatus("");
    statusTimer.current = window.setTimeout(() => setStatus(msg), 30);
  }, []);

  useEffect(() => {
    const root = sectionRef.current;
    if (!root) return;
    const paths = root.querySelectorAll<SVGPathElement>("[data-route]");
    paths.forEach((path) => {
      const id = path.getAttribute("data-route") as RoutePathId | null;
      const isActive = id === active;
      path.style.strokeDasharray = "1";
      path.style.opacity = isActive ? "1" : reduced ? "0.38" : "0.18";
      path.style.strokeWidth = isActive ? "2.25" : "1.35";
      if (reduced) {
        path.style.transition = "none";
        path.style.strokeDashoffset = isActive ? "0" : "1";
        return;
      }
      path.style.transition = "none";
      path.style.strokeDashoffset = "1";
      if (!isActive) return;
      void path.getBoundingClientRect();
      path.style.transition =
        "stroke-dashoffset 820ms cubic-bezier(.22,1,.36,1), opacity 320ms ease, stroke-width 220ms ease";
      path.style.strokeDashoffset = "0";
    });
  }, [active, reduced]);

  const selectRoute = (id: RoutePathId, moveFocus = false) => {
    if (moveFocus) pendingFocus.current = true;
    setActive(id);
    const route = routes.find((r) => r.id === id);
    if (route) announce(`Showing ${route.name}. Illustrative corridor only.`);
  };

  useEffect(() => {
    if (!pendingFocus.current) return;
    pendingFocus.current = false;
    const el = document.getElementById(`${baseId}-${active}`);
    if (el instanceof HTMLElement) el.focus({ preventScroll: true });
  }, [active, baseId]);

  const onListKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const i = ROUTE_IDS.indexOf(active);
    if (i < 0) return;
    if (e.key === "ArrowDown" || e.key === "ArrowRight") {
      e.preventDefault();
      selectRoute(ROUTE_IDS[(i + 1) % ROUTE_IDS.length], true);
    } else if (e.key === "ArrowUp" || e.key === "ArrowLeft") {
      e.preventDefault();
      selectRoute(ROUTE_IDS[(i - 1 + ROUTE_IDS.length) % ROUTE_IDS.length], true);
    } else if (e.key === "Home") {
      e.preventDefault();
      selectRoute(ROUTE_IDS[0], true);
    } else if (e.key === "End") {
      e.preventDefault();
      selectRoute(ROUTE_IDS[ROUTE_IDS.length - 1], true);
    }
  };

  const addRoutePlaces = () => {
    let added = 0;
    for (const id of placeIds) {
      const r = addPlace(id, "routes");
      if (r.action === "add") added += 1;
    }
    const names = placeIds.map((id) => getPlace(id)?.name ?? id).join(", ");
    if (added === 0) {
      announce(
        `Those places are already in your trip: ${names}. Open the planner to continue.`,
      );
    } else {
      announce(
        `Added ${added} ${added === 1 ? "place" : "places"} from ${activeRoute.name} to your trip planner.`,
      );
    }
  };

  return (
    <section
      id="routes"
      ref={sectionRef}
      className="atlas"
      aria-labelledby="routes-heading"
    >
      <div className="atlas-wrap atlas-intro">
        <p className="atlas-eyebrow">Interactive route atlas</p>
        <div className="atlas-intro-row">
          <h2 id="routes-heading" className="atlas-h2">
            Roads north from Delhi
          </h2>
          <p className="atlas-lede">
            Illustrative corridors only — not road geometry, travel times, or
            packages. Choose a route, then add its places to your trip planner.
          </p>
        </div>
      </div>

      <div className="atlas-shell atlas-wrap">
        <div className="atlas-map" data-map-frame>
          <div id="routes-map" className="atlas-map-inner">
            <NorthMapSvg
              activeId={active}
              staticAll={reduced}
              highlightOnly={active}
              litPlaces={litPlaces}
              labelMinPx={13}
              className="atlas-svg"
            />
          </div>
        </div>

        <div className="atlas-panel">
          <div
            className="atlas-list"
            role="listbox"
            aria-label="Illustrative routes from Delhi"
            aria-activedescendant={`${baseId}-${active}`}
            onKeyDown={onListKeyDown}
          >
            {routes.map((route, index) => {
              const selected = active === route.id;
              return (
                <button
                  key={route.id}
                  type="button"
                  role="option"
                  id={`${baseId}-${route.id}`}
                  aria-selected={selected}
                  tabIndex={selected ? 0 : -1}
                  className={cn("atlas-item", selected && "is-active")}
                  onClick={() => selectRoute(route.id)}
                >
                  <span className="atlas-item-index" aria-hidden="true">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <span className="atlas-item-copy">
                    <span className="atlas-item-name">{route.name}</span>
                    <span className="atlas-item-places">
                      {route.places.join(" · ")}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>

          <div
            key={active}
            className="atlas-detail atlas-detail-enter"
            aria-live="polite"
          >
            <p className="atlas-detail-label">Selected corridor</p>
            <h3 className="atlas-detail-name">{activeRoute.name}</h3>
            <p className="atlas-detail-line">{activeRoute.line}</p>
            <ul className="atlas-stops">
              {placeIds.map((id) => {
                const place = getPlace(id);
                if (!place) return null;
                const pressed = inTrip.has(id);
                return (
                  <li key={id}>
                    <span className="atlas-stop-name">{place.name}</span>
                    <span className="atlas-stop-meta">{place.descriptor}</span>
                    {pressed ? (
                      <span className="atlas-stop-flag">In your trip</span>
                    ) : null}
                  </li>
                );
              })}
            </ul>
            <div className="atlas-actions">
              <button
                type="button"
                className="atlas-btn atlas-btn-primary"
                onClick={addRoutePlaces}
              >
                {missing.length
                  ? `Add ${missing.length} to trip`
                  : "Already in your trip"}
              </button>
              <a className="atlas-btn atlas-btn-ghost" href="#plan">
                Open trip planner
              </a>
            </div>
          </div>
        </div>
      </div>

      <p className="sr-only" aria-live="polite">
        {status}
      </p>
    </section>
  );
}
