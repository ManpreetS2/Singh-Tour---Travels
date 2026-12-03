"use client";

import { useCallback, useState } from "react";
import { addPlace, usePlanner } from "@/lib/planner-store";
import { getPlace, routes, type RouteId } from "@/lib/destinations";

/** Destination stops only — Delhi is pickup, not listed again. */
const ROUTE_PLACE_IDS: Record<RouteId, string[]> = {
  triangle: ["agra", "jaipur"],
  amritsar: ["amritsar"],
  himalaya: ["shimla", "manali", "ladakh"],
  ganga: ["haridwar", "rishikesh", "kedarnath"],
  kashmir: ["vaishno-devi", "srinagar"],
};

/**
 * Compact suggested journeys — replaces the abstract SVG atlas.
 * Illustrative ideas only; not packages, prices or durations.
 */
export function SuggestedJourneys() {
  const { state } = usePlanner();
  const [status, setStatus] = useState("");
  const inTrip = new Set(state.placeIds);

  const addRoute = useCallback((id: RouteId, name: string) => {
    const ids = ROUTE_PLACE_IDS[id];
    let added = 0;
    for (const placeId of ids) {
      const r = addPlace(placeId, "routes");
      if (r.action === "add") added += 1;
    }
    const names = ids.map((pid) => getPlace(pid)?.name ?? pid).join(", ");
    setStatus(
      added === 0
        ? `${name} places are already in your trip: ${names}.`
        : `Added ${added} ${added === 1 ? "place" : "places"} from ${name} to your trip.`,
    );
  }, []);

  return (
    <section
      id="routes"
      className="journeys"
      aria-labelledby="routes-heading"
    >
      <div className="journeys-wrap">
        <p className="journeys-eyebrow">Suggested journeys</p>
        <h2 id="routes-heading" className="journeys-h2">
          Ideas from Delhi
        </h2>
        <p className="journeys-lede">
          Illustrative route ideas — not packages. Add the places to your trip,
          then continue in the planner.
        </p>

        <ul className="journeys-list">
          {routes.map((route) => {
            const ids = ROUTE_PLACE_IDS[route.id];
            const missing = ids.filter((id) => !inTrip.has(id));
            return (
              <li key={route.id} className="journeys-item">
                <div className="journeys-copy">
                  <h3>{route.name}</h3>
                  <p className="journeys-places">
                    Delhi · {route.places.join(" · ")}
                  </p>
                  <p className="journeys-line">{route.line}</p>
                </div>
                <button
                  type="button"
                  className="journeys-add btn-press"
                  onClick={() => addRoute(route.id, route.name)}
                >
                  {missing.length === 0 ? "Already in trip" : "Add to trip"}
                </button>
              </li>
            );
          })}
        </ul>
        <p className="journeys-status" role="status">
          {status}
        </p>
      </div>
    </section>
  );
}
