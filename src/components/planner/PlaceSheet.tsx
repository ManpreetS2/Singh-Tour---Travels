"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { plannerPlaces, regions } from "@/lib/destinations";
import { togglePlace } from "@/lib/planner-store";
import { useDialog } from "@/hooks/useDialog";

/**
 * Photograph picker: bottom sheet on phones, centred panel on wider screens.
 * Contents mount only while open, so closed it costs no image bytes.
 */
export function PlaceSheet({
  open,
  trigger,
  chosen,
  count,
  onClose,
}: {
  open: boolean;
  trigger: HTMLElement | null;
  chosen: string[];
  count: number;
  onClose: () => void;
}) {
  const [ref, dialog] = useDialog();
  const [note, setNote] = useState("");

  useEffect(() => {
    if (open) dialog.open(trigger);
    else dialog.close();
  }, [open, trigger, dialog]);

  // Grouped by region in order, but in one continuous grid: several regions
  // hold a single place, and a heading each would leave rows mostly empty.
  const places = regions.flatMap((region) =>
    plannerPlaces().filter((p) => p.regionId === region.id),
  );

  const toggle = (id: string) => {
    const r = togglePlace(id, "planner");
    setNote(r.action === "full" ? "Your list of places is full. Remove one first." : "");
  };

  return (
    <dialog
      ref={ref}
      className="tp-sheet"
      aria-labelledby="tp-sheet-title"
      onClose={() => {
        setNote("");
        onClose();
      }}
      // A click whose target is the dialog itself landed on the backdrop.
      onClick={(e) => e.target === e.currentTarget && dialog.close()}
    >
      {open && (
        <div className="tp-sheet-in">
          <header className="tp-sheet-head">
            <div>
              <h3 id="tp-sheet-title" className="tp-h3">
                Choose your places
              </h3>
              <p className="tp-help" role="status">
                {note ||
                  (count
                    ? `${count} in your trip`
                    : "Tap a photograph to add it")}
              </p>
            </div>
            <button
              type="button"
              className="tp-btn tp-btn-solid btn-press"
              onClick={() => dialog.close()}
            >
              Done
            </button>
          </header>
          <div className="tp-sheet-scroll">
            <ul className="tp-tiles">
              {places.map((place) => {
                const on = chosen.includes(place.id);
                return (
                  <li key={place.id}>
                    <button
                      type="button"
                      className="tp-tile btn-press"
                      aria-pressed={on}
                      onClick={() => toggle(place.id)}
                    >
                      <span className="tp-tile-pic">
                        <Image
                          src={place.image}
                          alt=""
                          fill
                          sizes="(min-width: 768px) 200px, 45vw"
                        />
                        <span className="tp-tile-mark" aria-hidden="true">
                          {on ? "✓" : "+"}
                        </span>
                      </span>
                      <span className="tp-tile-name">{place.name}</span>
                      <span className="tp-tile-region">{place.region}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      )}
    </dialog>
  );
}
