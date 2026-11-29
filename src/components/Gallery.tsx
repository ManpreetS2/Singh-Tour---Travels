"use client";

import Image from "next/image";
import { useEffect, useMemo, useRef, useState } from "react";
import { getPlace, places, regions, type Place } from "@/lib/destinations";
import { usePlanner } from "@/lib/planner-store";
import { useDialog } from "@/hooks/useDialog";
import { cn } from "@/lib/utils";

function galleryCards(): Place[] {
  return places.filter((p) => p.role !== "secondary");
}

export function Gallery() {
  const { addPlace } = usePlanner();
  const cards = useMemo(() => galleryCards(), []);
  const [activePlaceId, setActivePlaceId] = useState(cards[0]?.id ?? "amritsar");
  const [sheetPlaceId, setSheetPlaceId] = useState<string | null>(null);
  const [railReady, setRailReady] = useState(false);
  const [isMd, setIsMd] = useState(false);
  const [dialogRef, dialogApi] = useDialog();
  const sheetTrigger = useRef<HTMLElement | null>(null);
  const railRef = useRef<HTMLDivElement>(null);

  const activePlace = getPlace(activePlaceId) ?? cards[0];
  const activeRegion =
    regions.find((r) => r.id === activePlace?.regionId) ?? regions[0];
  const secondary = getPlace(activeRegion.photos[1]) ?? activePlace;
  const sheet = sheetPlaceId ? getPlace(sheetPlaceId) : null;

  const openSheet = (id: string, trigger: HTMLElement | null) => {
    sheetTrigger.current = trigger;
    setSheetPlaceId(id);
  };

  const closeSheet = () => {
    dialogApi.close();
    setSheetPlaceId(null);
  };

  useEffect(() => {
    if (sheetPlaceId) dialogApi.open(sheetTrigger.current);
  }, [sheetPlaceId, dialogApi]);

  // Defer mobile carousel image mounts until near viewport (~300px).
  useEffect(() => {
    const el = railRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setRailReady(true);
          io.disconnect();
        }
      },
      { rootMargin: "300px 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Desktop panel images must not download on phones (hidden md:grid is not enough).
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 768px)");
    const sync = () => setIsMd(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  return (
    <section
      id="destinations"
      className="px-0 py-16 md:px-8 md:py-28"
      aria-labelledby="gallery-heading"
    >
      <div className="mx-auto max-w-6xl px-4 md:px-0">
        <p className="font-label">Places from Delhi</p>
        <h2
          id="gallery-heading"
          className="font-display mt-3 max-w-[18ch] text-[clamp(1.85rem,4vw,3rem)] font-normal leading-tight text-forest"
        >
          The courtyard gallery
        </h2>
        <p className="mt-3 max-w-[42ch] text-stone">
          Places people often travel to from Delhi — not packages. Confirm
          details with us.
        </p>
      </div>

      <div
        ref={railRef}
        className="mt-10 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-4 md:hidden"
        style={{ scrollbarWidth: "none" }}
        aria-label="Destination photos"
      >
        {cards.map((place, index) => (
          <button
            key={place.id}
            type="button"
            className="btn-press relative w-[72vw] max-w-[300px] shrink-0 snap-center overflow-hidden bg-forest/10 text-left"
            style={{ aspectRatio: "3 / 4" }}
            onClick={(e) => openSheet(place.id, e.currentTarget)}
            aria-haspopup="dialog"
          >
            {railReady ? (
              <Image
                src={place.image}
                alt=""
                fill
                sizes="72vw"
                loading="lazy"
                fetchPriority={index < 2 ? "auto" : "low"}
                className="object-cover"
              />
            ) : null}
            <span className="absolute inset-x-0 bottom-0 bg-[color-mix(in_srgb,var(--forest-deep)_80%,transparent)] px-3 py-3">
              <span className="font-label block text-gold-light">
                {place.region}
              </span>
              <span className="font-display mt-1 block text-[22px] font-normal text-ivory">
                {place.name}
              </span>
            </span>
          </button>
        ))}
      </div>

      <div className="mx-auto mt-16 hidden max-w-6xl grid-cols-12 gap-10 md:grid">
        <div className="col-span-5">
          <div className="sticky top-[calc(var(--header-h)+24px)] space-y-8">
            {regions.map((region, index) => {
              const list = region.placeIds
                .map((id) => getPlace(id)!)
                .filter(Boolean);
              return (
                <div key={region.id}>
                  <p className="font-label">
                    {String(index + 1).padStart(2, "0")} · {region.label}
                  </p>
                  <ul className="mt-3 space-y-1">
                    {list.map((place) => {
                      const on = activePlaceId === place.id;
                      return (
                        <li key={place.id}>
                          <button
                            type="button"
                            className={cn(
                              "btn-press min-h-11 w-full text-left font-display text-[28px] font-normal leading-tight transition-colors duration-300",
                              on ? "text-forest" : "text-stone hover:text-forest",
                            )}
                            onMouseEnter={() => setActivePlaceId(place.id)}
                            onFocus={() => setActivePlaceId(place.id)}
                            onClick={(e) => openSheet(place.id, e.currentTarget)}
                            aria-haspopup="dialog"
                            aria-current={on ? "true" : undefined}
                          >
                            {place.name}
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              );
            })}
          </div>
        </div>

        <div className="col-span-7">
          <div className="sticky top-[calc(var(--header-h)+24px)]">
            <div className="relative">
              <div className="relative aspect-[4/5] w-[88%] overflow-hidden bg-forest/10">
                {isMd && activePlace ? (
                  <Image
                    key={activePlace.id}
                    src={activePlace.image}
                    alt={`${activePlace.name}, ${activePlace.region}`}
                    fill
                    sizes="44vw"
                    loading="lazy"
                    className="object-cover"
                  />
                ) : null}
              </div>

              {isMd && secondary && secondary.id !== activePlace?.id && (
                <div className="absolute -bottom-8 right-0 z-10 aspect-[4/5] w-[38%] overflow-hidden shadow-[0_16px_48px_rgba(30,33,32,0.22)]">
                  <Image
                    key={secondary.id}
                    src={secondary.image}
                    alt={secondary.name}
                    fill
                    sizes="20vw"
                    loading="lazy"
                    className="object-cover"
                  />
                </div>
              )}
            </div>

            {activePlace && (
              <div className="mt-12 max-w-[34ch]">
                <p className="font-label text-gold-deep">{activePlace.region}</p>
                <p className="font-display mt-2 text-[24px] font-normal text-forest">
                  {activePlace.name}
                </p>
                <p className="mt-2 text-[15px] text-stone">
                  {activePlace.sentence}
                </p>
                <p className="mt-3">
                  <a
                    href={activePlace.creditUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="link-underline inline-flex min-h-11 items-center text-[13px] text-stone"
                  >
                    {activePlace.credit} · {activePlace.license}
                  </a>
                </p>
              </div>
            )}
          </div>
        </div>
      </div>

      <dialog
        ref={dialogRef}
        className="fixed inset-x-0 bottom-0 top-auto m-0 w-full max-w-none rounded-t-md border-0 bg-ivory p-0 shadow-[0_-20px_60px_rgba(30,33,32,0.25)]"
        aria-labelledby="place-sheet-title"
        onCancel={(e) => {
          e.preventDefault();
          closeSheet();
        }}
      >
        {sheet && (
          <div className="mx-auto flex w-full max-w-lg flex-col">
            <div className="flex justify-center pt-3">
              <span className="h-1 w-10 rounded-full bg-hairline" aria-hidden />
            </div>
            <div className="relative mt-3 aspect-[16/10] w-full overflow-hidden">
              <Image
                src={sheet.image}
                alt={sheet.name}
                fill
                sizes="100vw"
                loading="lazy"
                className="object-cover"
              />
            </div>
            <div className="px-5 pb-8 pt-5">
              <p className="font-label">{sheet.region}</p>
              <h3
                id="place-sheet-title"
                className="font-display mt-2 text-[28px] font-normal text-forest"
              >
                {sheet.name}
              </h3>
              <p className="mt-2 text-stone">{sheet.sentence}</p>
              <p className="mt-3">
                <a
                  href={sheet.creditUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="link-underline inline-flex min-h-11 items-center text-[13px] text-stone"
                >
                  {sheet.credit} · {sheet.license}
                </a>
              </p>
              <div className="mt-6 flex gap-3">
                <button
                  type="button"
                  className="btn-press btn-forest min-h-12 flex-1 rounded-sm bg-forest text-ivory"
                  onClick={() => {
                    addPlace(sheet.id);
                    closeSheet();
                    document
                      .getElementById("plan")
                      ?.scrollIntoView({ behavior: "smooth" });
                  }}
                >
                  Add to my journey
                </button>
                <button
                  type="button"
                  className="btn-press min-h-12 min-w-12 rounded-sm border border-stone/40 px-4 text-forest"
                  onClick={closeSheet}
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        )}
      </dialog>
    </section>
  );
}
