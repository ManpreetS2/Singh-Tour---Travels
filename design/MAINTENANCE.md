# Maintenance guide: change content without damaging the identity

For future agents and developers. Read [`AGENTS.md`](../AGENTS.md), [`design-system.md`](design-system.md) and [`RESOURCE-STANDARD.md`](RESOURCE-STANDARD.md) first. Build with `npm run build` (webpack, required) and check with `npm run lint && npm run typecheck && npm test` (browser tests need `next start -p 43123` or `TEST_BASE_URL`).

## Identity rules (do not break)

1. **Palette:** ivory `#f6f1e7`, forest `#1f3b2d` / forest-deep, garden, brick `#a9471f`, restrained gold `#b08d57`. Tokens live in `src/app/globals.css`; use `var(--…)`, never a new hex. Gold is a hairline or dot, **never** body text: use `--gold-deep` on light grounds and `--gold-light` on forest.
2. **Type:** Anybody (display, extended), Bricolage Text (body), Yatra One (Hindi only). No second display face.
3. **Brand marks:** `MilestoneMark` (the ST milestone) and `HindiNameMark` / `ShirorekhaMark` in `src/components/icons/`. Do not redraw, recolour or stretch them; do not add emoji or a stock icon set beside them. Bilingual name stays "Singh Tour & Travels" with the Devanagari name beneath or beside it.
4. **Honesty:** every business fact comes from `src/lib/business.ts`. Do not add prices, fleet, awards, statistics, testimonials, or claims that are not in [`OWNER-CHECKLIST.md`](OWNER-CHECKLIST.md) as confirmed. Do not repeat a claim already made in the section above or below it.
5. **Motion:** transform / opacity / clip-path only, inside `prefers-reduced-motion: no-preference`. Hover effects only under `(hover: hover) and (pointer: fine)`. Controls keep a 44 px target, `touch-action: manipulation`, and a visible gold-light (on forest) or forest (on ivory) focus ring.
6. **No horizontal overflow** at 320 px or at 200% text size; check after every change.

## Contact details

WhatsApp number and traveller cap live in **`src/lib/config.ts`** (override with `NEXT_PUBLIC_WHATSAPP_E164` / `NEXT_PUBLIC_WHATSAPP_ENABLED=false`). Display phone and derived links (`callUrl`, `smsUrl`, `whatsappUrl`, `primaryContactHref`) live in `src/lib/business.ts`. Header, hero, sticky bar, Contact, Footer and planner all consume those helpers — do not hard-code `wa.me` or the number in components. WhatsApp is **on by default** after owner confirmation; opening a link only opens a draft for the customer to review. Keep `phoneDisplay` and `phoneTel` in step. After changing the number, search the repo (`grep -rn`) for the old digits.

## Photographs

Rule: **a photograph is only added together with its credit**. `npm run test:credits` fails when a photograph is used without a footer credit, has a duplicate credit, or when a credit points at a missing file.

| Photograph | Where it lives | How to replace | Credit lives in |
|---|---|---|---|
| Hero (and the Contact band, which reuses it) | `public/hero/rohtang-sunburst-{mob,tab,desk}-*.{avif,webp}`, constants in `src/lib/hero-images.ts` | Export three crops (mobile 480/828 portrait, tablet 820/1024 3:4, desktop 1280/1920 wide) as AVIF q50 + WebP q72, keep the filenames (or edit the srcset constants and the `<link rel=preload>` in `Hero.tsx` together). Keep it to one network request per viewport (`test:production-page`). Check the Contact band still works: its crop is set by `.ct-img` in `src/app/closing.css`. | `HERO_CREDIT` in `hero-images.ts` |
| Destinations (12) | `public/images/destinations/{id}-4x5-{400,480,640,828,1200}` and `{id}-st-{900,1300,1700}` (AVIF + WebP) | Put the original at `/tmp/s4-orig/{id}.jpg`, adjust its focal point in `scripts/gen-s4-photos.mjs`, run `node scripts/gen-s4-photos.mjs` (uses `sharp`). The originals are not stored in the repo; the source URL is in `places`. | The place record in `src/lib/destinations.ts` (`credit`, `creditUrl`, `license`) |
| Services (Harsil road) | `public/images/services/harsil-road-*` | Replace the files, keep names | `FILE_CREDITS["services/harsil-road"]` in `src/lib/credits.ts` |
| Amber Fort interlude | `public/images/v2/jaipur-amber-opt.jpg` (`WindowOpens.tsx`) | Replace file or remove the component | `FILE_CREDITS["v2/jaipur-amber-opt.jpg"]` in `credits.ts` (and delete the entry if the photo goes) |
| The owner's own photos | any of the above | Same files; set the credit to the firm (`license: "© Singh Tour & Travels"`), add `licenseUrl: ""`; then update the Footer concept-demo line, which currently says photos are not of the business's cars, drivers or premises | as above |

Footer credits are generated: `src/lib/credits.ts` combines the hero, every `places` entry and `FILE_CREDITS`, and de-duplicates by source URL. Do not type a credit into `Footer.tsx`. Allowed licences with deed links: `CC BY x.y`, `CC BY-SA x.y`, `CC0`, `Pexels License`, `Free Art License`; anything else shows as text (`licenseUrl()` in `credits.ts`: add a mapping if you add a new licence). Update the tables in `CREDITS.md` and `public/hero/CREDITS.md` too.

When choosing photographs: dusk or golden hour, a real place that matches its caption, no people's faces in focus without consent, no logos or watermarks. A new frame should not be harsh midday if its neighbours are dusk (see the Amber note in the design assessment).

## Destinations

A destination is one entry in `places` (`src/lib/destinations.ts`): `id`, `name`, `region`, one-line `descriptor`, one `sentence`, `alt` text describing the image, `avg` (average colour for the loading placeholder), `credit` fields, and `prefs` / `terrain`. After adding or removing one:

1. Generate the 8 image derivatives (see Photographs).
2. Add or remove it from the `routes` corridors and the lookup alias list in `destinations.ts`, and its node in the atlas map (`NorthMapSvg.tsx`).
3. Run `npm run test:map`, `npm run test:planner-destinations`, `npm run test:credits`.
4. Update every count that says "twelve" in copy; search for it.

## Branding or colour changes

Change a token in `globals.css`, then re-run the contrast check in the closing verification (all text ≥ 4.5:1; closing sections measure 5.32:1 at minimum). Do not introduce per-section colours. The closing sections use the `cl-`, `rv-`, `ct-`, `ft-` prefixes in `src/app/closing.css` and nothing else: keep them there.

## Credits, privacy and copyright

- Footer "Privacy at a glance" must continue to describe only what the code does. If you add analytics, cookies, a new form field, or a new place data is stored or sent, update the bullets **in the same change**. It is not a privacy policy; the owner has to supply one ([`OWNER-CHECKLIST.md`](OWNER-CHECKLIST.md) item 10).
- The "Concept demo" lines (Hero chip, planner demo mode, Footer) are removed together at launch, never one at a time.

## Before you push

`npm run lint && npm run typecheck && npm run build`, then `npm test` against `next start`. Look at the actual page at 390, 820 and 1440 px; a passing test is not a visual review.
