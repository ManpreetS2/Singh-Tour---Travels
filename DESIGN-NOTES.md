# DESIGN-NOTES — V3 “Courtyard”

Contemporary luxury direction with Indian character for Singh Tour & Travels. Built on the V1 inquiry stack (`/api/inquiry`, validation, honeypot, rate limit, Call/SMS fallback).

## Direction sources → implementation

| Resource / reference | What we took | Where it lives |
|---|---|---|
| **Amanbagh (Aman)** | Light display + humanist sans; place-first region/name/sentence; typographic contact list; “Getting here” as plain lines | `Gallery.tsx`, `Contact.tsx`, `globals.css` (Anek 300 + Mukta) |
| **Oberoi Udaivilas** | Local-time utility line (no weather API); quiet booking teaser → planner jump | `Hero.tsx` Delhi clock; `#plan` CTA |
| **The SUJÁN Life** | Sans-led luxury; one large pull-quote + offset smaller reviews; Delhi address as credential | `Reviews.tsx`, `Footer.tsx` |
| **Badrutt’s Palace** (Curated.design) | Utility line above hero; two CTA sizes; captioned imagery; ScrollTrigger reveals (desktop) | `Hero.tsx`, `Reveal.tsx`, `RoutesMap.tsx` desktop GSAP |
| **Singita** | 7:5 / 5:7 asymmetric grids; journey-designer tone for planner | `Gallery.tsx` desktop, `TripPlanner.tsx`, section layouts |
| **Taste Skill** | Word-highlight scroll colour; picture-develops film look (once) | `Statement.tsx`, Pangong arrival in `RoutesMap.tsx` |
| **Scroll Craft** | Desktop map pin span ~1.4 screens / scrubbed draw | `RoutesMap.tsx` ScrollTrigger scrub 0.6 |
| **SiteReel therma** (idea only) | Sentence-complete planner + mini map lighting stops | `TripPlanner.tsx` |
| **Emil Kowalski** | Button press `scale(.97)` | `.btn-press` in `globals.css` |
| **Departures (V2 A)** | Sentence planner + stub summary — without boards/tickets | `TripPlanner.tsx` |
| **Safarnama (V2 B)** | Wikimedia destination photography set | `public/images/v2/*`, `CREDITS.md` |

## Skipped on purpose

- Retro departure boards, split-flap, boarding-pass chrome (owner rejected industrial look).
- Heavy serif display (Aman-like quiet via Anek 300 instead).
- Hero video / WebGL / Lenis (4G budget).
- FAQ accordion (no owner-supplied answers — inventing none).
- Google Maps iframe embed (QW-14); static SVG area map instead.
- WhatsApp control when flag is OFF (not CSS-hidden).
- State/country outlines on the route map (boundary sensitivity); rivers only, “not to scale”.

## Route map — PM amendment (Bug Hunter / Engineering Researcher)

- **Portrait only:** `position: sticky; top: var(--header-h)`; `max-height: min(45svh, 100svh − header − Call bar − safe-area)`.
- **No** scroll-jacking, **no** GSAP pin, **no** scroll-snap on phones.
- **Landscape or height &lt; ~600px:** map inline; chapters stack with a small per-route highlight SVG.
- Reduced motion: all routes drawn statically.
- Playwright: `npm run test:map` at 390×844 and 844×390 — chapter headings must not be covered by the map or Call bar.

Files: `RoutesMap.tsx`, `NorthMapSvg.tsx`, `globals.css` (`.map-sticky-frame`), `scripts/map-coverage.mjs`.

## Palette & type

Tokens in `globals.css` (`--ivory`, `--forest`, `--gold-deep`, …). Gold `#B08D57` is decoration only; text uses `--gold-deep` / `--gold-light`. Anek Devanagari + Mukta via `next/font` in `layout.tsx`. Display weight 300–400 (instanced ~350); desktop display clamps up to ~96px. Wordmark + charbagh mark: `Wordmark.tsx`.

## Polish pass (post d575f5d)

- **Hero:** Amber Fort golden-hour full-bleed (not Humayun’s); ivory type band; clip/scale reveal ≤900ms; mobile photo above the fold with headline.
- **Gallery:** Desktop place hover/focus crossfades large image + offset secondary; mobile horizontal snap cards.
- **Planner:** Placeholder “a few places you choose”; thumbnail chips; summary map artwork removed.
- **Rhythm:** One WindowOpens interlude; gold hairline `SectionRule` between sections.

## QA carried from V1 (QW-01…16)

Sticky bar padding + safe-area; opaque header + scroll-margin; landscape hero; AA contrast pairs; en-IN `dd/mm/yyyy`; ≥44px targets; no text on raw photos (caption bars ≥80% forest-deep); WhatsApp flag; no customer-facing Telegram/tech wording; geo-correct Commons photos; concept demo note in hero + footer.

## V4 Premium (`v4-premium`) — Bug Hunter + functional

Preserves V3 at tag `v3.0` → `7da58d5`. No further pushes to `v3-luxury`.

### Functional
- TripPlanner POSTs `/api/inquiry` (pickup, destinations, dates, trip type, passengers, vehicle preference labelled preference, name+phone required, optional email, summary).
- Delivery honesty: `sent` only after gated Telegram 2xx; otherwise **Demo mode — not sent to the business** + Call/SMS. Channels require explicit env flags (`TELEGRAM_ENABLED`, WhatsApp `NEXT_PUBLIC_WHATSAPP_ENABLED`).
- Planner state in `PlannerProvider` + `sessionStorage`; gallery add no longer remounts via React key.
- Tests: `test:inquiry-unit`, `test:inquiry`, `test:map` (sticky pin + coverage), `test:planner`.

### P1/P2
- Sticky map sibling in tall parent; Escape menu + `showModal` sheets; SMS beside Call; GSAP desktop-only; reduced-motion chapters full contrast; Amber interlude ≤100svh on mobile; single h1 (sr-only + aria-hidden visuals); contrast fixes for labels on forest-deep.

### Perf notes
- Fonts: Anek Latin 400 + Mukta Latin/Devanagari 400, **no preload** → ~100 KiB; hero display uses system fallback until swap.
- Webpack + `@tailwindcss/postcss` for production CSS (Turbopack prod CSS hrefs were broken).
- Hero: server component + `getImageProps` art direction (`hero-mobile-828` / desktop LCP JPEG); `fetchPriority=high` on single `<img>`; next/image AVIF/WebP at 390w ≈11 KiB.
- Islands: Header / Statement / PlannerIsland (Gallery+TripPlanner) / BelowFold (WindowOpens+RoutesMap, dynamic) / MobileStickyBar. Reviews/Contact/Footer server.
- Bundle (first load, no below-fold scroll): ~533 KiB JS — dominated by Next/React framework chunks (~480 KiB); app `page` ~38 KiB; GSAP only in lazy RoutesMap chunks (not on mobile first load).
- Mobile LCP under slow-4G simulate stays ~3.3s; 2.5s not reachable without leaving React/Next or gutting above-fold media.
