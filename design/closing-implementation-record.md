# Closing experience — design-resource implementation record

Branch `v4-claude-closing` (from `v4-premium`). Scope: Reviews, Contact, Footer.
Not touched: planner, route explorer, shared state, approved sections, Header.

## 1. Source access (honest report)

| Source | Result |
|---|---|
| Google Doc https://docs.google.com/document/d/1d148V6uLbkHy-gMT6BAwbumZUVLPXNmPUqbq0RhfPdk/edit (engineering resources #1) | **Not readable.** Docs connector: access denied; public export: HTTP 401. |
| Google Doc https://docs.google.com/document/d/1JQBR4G0qatpcC-b_iKq04ihTwqojlsKd0nJ3EiCt2bw/edit (engineering resources #2) | **Not readable.** Docs connector: access denied. |

Neither document was read; nothing in this record claims otherwise. The canonical
GitHub sources named in the brief were read instead (all five are MIT-licensed,
verified via the GitHub API). If the owner shares the two docs, re-check this
record against them.

## 2. Resources actually consulted

| Resource | URL | What was read | Applied |
|---|---|---|---|
| Taste Skill 2.5 | https://github.com/leonxlnx/taste-skill (`skills/taste-skill/SKILL.md`) | House rules, "place" page-kind plan | Photograph-led, flat grounds, one main action per screen, one type moment, no stacked effects; equal left/right edges (`.cl-wrap`); hover = underline draw / 1–2 px step / press; licence credits as footer lines, not captions under imagery |
| UI UX Pro Max | https://github.com/nextlevelbuilder/ui-ux-pro-max-skill (`.claude/skills/ui-ux-pro-max/SKILL.md`) | Priority table | Contrast ≥ 4.5:1, 44 px targets, no hover-only affordances, SVG icons (no emoji), no horizontal scroll, semantic tokens, reduced-motion mandatory, animate transform/opacity only |
| Emil Kowalski skills | https://github.com/emilkowalski/skills — `mobile-native`, `animation-performance`, `break-ui`, `emil-design-eng` | Full text | See §4 |
| Scroll Craft | https://github.com/nateherkai/scroll-craft | `SKILL.md` | Principles only: separate mobile composition, verify by actually scrolling desktop / mobile / reduced-motion, "a green run is not a real phone". Engine/video pipeline **not** used |
| GSAP skills | https://github.com/greensock/gsap-skills (`gsap-scrolltrigger`) | Read | Not used (see §5) |
| Live references | aman.com, singita.com, rosewood (`rosewoodhotels.com/en`) — footers screenshotted at 1440 and 390 | Studied | See §3 |
| Not retrievable / not used | curated.design, godly.design, layers.to, sitereel.ai, reactbits.dev | Not opened | Existing project notes (`DESIGN-NOTES.md`) already credit Curated/Aman/Singita; no React Bits component was warranted |

## 3. Live-site study → decisions

- **Rosewood** — four small-label columns, hairline separators, one centred mark; on phones the columns collapse to **hairline accordion rows**. → Footer uses hairline-separated registers; Photo credits and Privacy are native `<details>` rows with a chevron on phones.
- **Singita** — one warm accent action ("Plan your trip"), legal links as a quiet dot-separated line, accordion on mobile. → Contact has exactly one filled action (Plan your journey) under the phone number; secondary actions are text links.
- **Aman** — sparse typographic link lists, one outlined contact button, legal links as plain text, copyright on a hairline. → Footer nav and legal are plain text links; no icon rows, no social grid (the business has no verified social profiles).
- Not copied: all three use serif display; this project's Anybody/Bricolage/Yatra system is retained.

## 4. Emil Kowalski guidance → code

| Guidance | Where |
|---|---|
| `mobile-native` — hover only under `(hover:hover) and (pointer:fine)` | every `:hover` in `closing.css` is gated |
| `mobile-native` — no tap flash, `touch-action: manipulation` | end of `closing.css` (`.rv a, .ct a, .ft a, .ft summary`) |
| `mobile-native` — `svh`, safe-area | gutters use `env(safe-area-inset-*)`; no `100vh` used |
| `animation-performance` — transform/opacity only; no `transition: all`; CSS not JS | all entrances are CSS `animation-timeline: view()` on transform/opacity (plus `clip-path` for the star fill). Zero JS animation |
| `emil-design-eng` — press feedback 100–160 ms, scale .97 | existing `.btn-press`; phone-icon press .95 |
| `break-ui` — worst-case inputs | 320 px viewport; 200 % root font; no-JS; reduced motion; long Hindi/English name lockup wraps (§6) |

## 5. Techniques considered and rejected

- **GSAP / ScrollTrigger** — approved sections already ship GSAP (desktop-only, lazy). CSS view-timeline gives the same entrances with no JS, no extra chunk and a native fallback (content simply visible where unsupported).
- **Scroll-Craft scrubbed video / pinned scenes** — violates the mobile budget and the "no scroll-jacking" rule in `DESIGN-NOTES.md`.
- **React Bits** — no component beat plain CSS for a three-section closing; no new dependency added.
- **Embedded map / the old `contact-map.svg`** — the old image was a hand-drawn illustration captioned "OpenStreetMap contributors" (not actual OSM data; "Woodland Park" label unverified). Removed from the page rather than presented as a map. A real embed would load Google/OSM third-party content (QW-14 skipped it deliberately); **Get directions** opens Google Maps instead.
- **Fabricated social proof** — no new quotes (all three stored reviews already appear in Brand & Trust), no awards, fleet, prices, policies or social links.
- **Per-section `SectionRule`** between Reviews and Contact — removed (one line in `page.tsx`); the ivory → forest photo edge is the divider.

## 6. What was built

**Reviews** (`Reviews.tsx`) — "Read what guests wrote." Oversized 4.6 numeral with gold-filled stars (clip-path to 92 %), "30 reviews on Google", the four Google review themes as a typographic ledger with gold hairlines that draw in, and one CTA to the authentic Google listing. States that figures may differ from live Google. No testimonial text. Note: the rating also appears in the (approved) hero; this is the one deliberate repeat and can be dropped by deleting `.rv-score`.

**Contact** (`Contact.tsx`) — Bookend: the D1 hero sunrise reused (same files and srcsets → zero extra bytes, verified) behind a forest veil; copy only sits where the veil is ≥ ~85 %. "Tell us where you're going." The phone number is the call to action (`tel:`), then **Plan your journey** (`#plan`), **Text us** (`sms:` with prefilled enquiry; WhatsApp only if `NEXT_PUBLIC_WHATSAPP_ENABLED=true`). The ivory **milestone plaque** echoes the ST mark (arched body, brick cap carrying the Hindi name, garden base) and carries the verified facts: name, category, address, Plus Code, hours, phone, **Get directions** (Google Maps, new tab). Plaque rises into the photo on desktop.

**Footer** (`Footer.tsx`, `FooterDisclosure.tsx`, `lib/credits.ts`) — Road line (Tilak Nagar → Plus Code), bilingual lockup (MilestoneMark + English name + Hindi shirorekha mark), on-page nav, Find us, **Photo credits & licences** (all 14: hero, Pexels Harsil, 12 destinations; each source and licence linked; modification notice kept), **Privacy at a glance**, © line, concept-demo line (retained), back to top. The hero's `#credits` link opens the credits disclosure.

**Privacy copy contains only facts verifiable in code**: no cookies/analytics/trackers; planner state in `sessionStorage`; form data sent only on submit and the form states delivered vs. prepared; Google links are Google's. It does **not** claim a business privacy policy. The owner must supply a formal policy / registered-business details when they exist.

## 7. Verification (production build, `next build --webpack`, `next start`)

| Check | Result |
|---|---|
| `npm run lint` (`eslint src`) | clean |
| `next build` + TypeScript | pass |
| `test:inquiry-unit`, `test:planner-store`, `test:planner-destinations` | pass |
| `test:inquiry`, `test:map` (390×844 portrait + 844×390 landscape), `test:planner` | pass |
| Horizontal overflow at 320 / 360 / 390 / 768 / 1024 / 1440 | none |
| Same at 390 px with root font 200 % and with JavaScript disabled | none |
| Tap targets (non-inline links, summaries) | all ≥ 44 px at 6 widths |
| Contrast (16 text/background pairs, computed) | min **5.32:1** (gold-deep on ivory); dark-band text 8.6–10.2:1 |
| Focus ring | brick on ivory; **gold-light on dark bands, forest on plaque** (fixed after review: brick on forest-deep was ~2.4:1) |
| Tab order | Reviews → Contact (call, plan, text, plaque) → footer → disclosures; photo-credit tag moved after content in DOM |
| Layout shift across a full scroll | CLS 0.0000 (390) / 0.0002 (1440) |
| Extra image bytes for Contact photo | none: 1 hero request total on load and after full scroll (390: `mob-828.avif`, 1440: `desk-1920.avif`) |
| JS added | one 40-line client island (`FooterDisclosure`); Reviews/Contact/Footer otherwise server-rendered |
| CSS | `closing.css` 21 KB raw / 4.6 KB gzip (old `.reviews-cta` block removed) |
| Reduced motion | entrances disabled; final state static (screenshots) |

Defects found and fixed during review: 26 px overflow at 320 px (footer lockup);
10 px overflow at 200 % text (review themes, phone number, plaque rows, footer links);
low-contrast focus ring on dark; photo-credit tab-stop order; arched plaque too tall on phones; too many pills (Text us, credit tag, count → text/rect); footer name wrapping at 1440.

**Not verified:** real-device behaviour (Safari iOS, hardware 120 Hz, real thumbs) — headless Chromium only; Lighthouse was not run. `animation-timeline: view()` is Chromium/Safari 26+; elsewhere content simply shows without entrances. `npm run dev` (Turbopack) 404s a GSAP chunk and blocks hydration — pre-existing, unrelated, production is unaffected.

## 8. Files

New: `src/app/closing.css`, `src/components/FooterDisclosure.tsx`, `src/lib/credits.ts`, `design/closing-implementation-record.md`, `design/closing-screenshots/*`.
Changed: `src/components/Reviews.tsx`, `Contact.tsx`, `Footer.tsx` (rewritten); `src/app/globals.css` (+1 `@import`, −`.reviews-cta`); `src/app/page.tsx` (−1 `SectionRule`).
Orphaned (left in place): `public/images/v2/contact-map.svg`.

## 9. Screenshots (`design/closing-screenshots/`)

Before: `before-desktop-1440.jpg`, `before-mobile-390.jpg`.
After: `after-desktop-1440.jpg`, `after-tablet-820.jpg`, `after-mobile-390.jpg` (reduced-motion full closing); `after-desktop-contact-viewport.jpg`, `after-mobile-contact-viewport.jpg`, `after-mobile-plaque-viewport.jpg` (real scrolled frames with entrances).

## 10. Integration adjustment

In `v4-integration`, the repeated score and count were removed from the Reviews section, and those claims were removed from SEO metadata. The frozen hero still contains the current 4.6 / 30 demo copy; owner confirmation is required before public promotion. The review themes and link to the live Google listing remain. The original branch screenshots above document the specialist branch as delivered. Updated integration screenshots are [`reviews-desktop.png`](closing-screenshots/integration/reviews-desktop.png) and [`reviews-mobile.png`](closing-screenshots/integration/reviews-mobile.png).
