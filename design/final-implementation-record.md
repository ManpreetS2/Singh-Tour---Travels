# Final pass record: closing sections in the integrated site

Branch `v4-design-final`, based on Codex's local `v4-integration` @ `e1c4a2e`. That branch was **not on origin** when this pass started (`git ls-remote` shows no `v4-integration`); I fetched it from Codex's local checkout (read-only) and branched from it. It already contains my closing work through `0982339`, the planner (`61a13be`) and Cursor's atlas and QA notes.
Owned scope: Reviews, Contact, Footer, `closing.css`, `credits`, and their records. Nothing else was edited. Whole-site findings are in [`final-design-assessment.md`](final-design-assessment.md); owner questions in [`OWNER-CHECKLIST.md`](OWNER-CHECKLIST.md); maintenance rules in [`MAINTENANCE.md`](MAINTENANCE.md). The earlier build record is [`closing-implementation-record.md`](closing-implementation-record.md) (resources consulted, Emil mapping, rejected techniques; still valid).

## Defects found by looking at the integrated page, and fixed

| # | Defect (evidence: [`before-closing-desktop-1440.jpg`](final-screenshots/before-closing-desktop-1440.jpg), [`before-closing-mobile-390.jpg`](final-screenshots/before-closing-mobile-390.jpg)) | Fix | After |
|---|---|---|---|
| 1 | **Amber Fort photo had no footer credit** (A.Savin, Free Art License; only a caption saying "FAL"). 14 credits listed, 15 photographs used. | `FILE_CREDITS` in `src/lib/credits.ts` now holds every photograph that has no data record (Harsil, Amber Fort) with its Commons source and licence deed; `CREDITS.md` updated. | Footer lists 15, no duplicates |
| 2 | **Credit test could not run** (`package.json` ran it with `node`, which cannot import `.ts`) and could not catch an uncredited photograph. | `test:credits` now uses `tsx`. The test scans `src/` for photograph paths and fails when one has no `FILE_CREDITS` entry. Proven: removing the Amber entry fails the test; restoring it passes. | `npm run test:credits` passes (22 checks) |
| 3 | **Reviews on desktop lost its two-column composition** during integration: heading top-left, a full-width stack of four huge theme rows under it, half the section empty. | Restored the grid: heading, line and Google link on the left, themes ledger on the right. H2 capped at 4rem so it sets in two lines; theme type capped at 2.4rem so no wrap. Stale rating-star keyframes removed. | [`after-closing-desktop-1440.jpg`](final-screenshots/after-closing-desktop-1440.jpg) |
| 4 | **Privacy bullets understated what the planner stores.** The code persists name, phone and email drafts in `sessionStorage`; the footer said only "choices". | Bullets now say the planner keeps choices *and any name, phone number or email typed* in session storage (cleared on tab close), that nothing is sent until Send, and that the planner reports whether the enquiry went through and offers call and text if it did not. | `Footer.tsx` `#privacy` |
| 5 | **Contact reused the hero frame almost verbatim**, so the page opened and closed on the same image. | Same files, zero extra bytes, but oversized and shifted (`.ct-img`) so the ridge and rays sit left of centre. Copy contrast re-measured over the new crop: ≥ 7.05:1 for eyebrow, heading, lede, call label, number at 390, 820 and 1440 px. | [`scrolled-contact-desktop-1440.jpg`](final-screenshots/scrolled-contact-desktop-1440.jpg) |
| 6 | **Repeated claims in my sections.** "Open 24 hours" appeared in the Contact eyebrow, plaque, footer meta; the Plus Code in the plaque, road line and footer meta; the footer blurb restated the About paragraph. | Contact eyebrow → "Contact · Tilak Nagar, Delhi". Footer meta → "Open 24 hours" only (Plus Code stays in the plaque and the road line). Footer blurb → "A private car with a driver, for trips from Tilak Nagar, Delhi." | |
| 7 | **Footer nav order did not match page order.** | Now About, Services, Destinations, Plan your journey, Routes, Reviews, Contact. | |
| 8 | Credit fine print repeated the concept-demo line. | Fine print is now only licence and cropping; the single demo disclosure stays in the footer base line. | |
| 9 | Reviews copy. | Lede: "A few of their words appear earlier on this page. Every review, in full and as written, is on our Google listing." Theme label: "Themes listed on Google" (provenance). The rating and count are deliberately **not** repeated here (Hero holds them; Codex removed them in integration; I kept that). | |

Preserved unchanged: the ST milestone plaque, bilingual lockup, focus-ring colours (gold-light on forest, forest on the plaque), tab order (call first), `FooterDisclosure` behaviour, no-JS rendering, 44 px targets, `minmax(0,1fr)` / `overflow-wrap` hardening.

## Verification (production build, `next build --webpack` + `next start`)

| Check | Result |
|---|---|
| `npm run lint`, `npm run typecheck`, `npm run build` | Pass |
| `test:credits` | Pass (hero, 12 places, 2 file credits, no duplicates, no orphan or uncredited image) |
| `test:production-page`, `test:planner`, `test:map`, `test:destination-scroll`, `test:planner-ui` | Pass against the build |
| Horizontal overflow at 320, 360, 390, 768, 820, 1024, 1440 px | 0 px on the page; 0 closing elements beyond the viewport |
| 390 px at 200% root font size | 0 overflow |
| JavaScript disabled at 390 px | 0 overflow; credits and privacy are native `<details>`, all 29 credit links present |
| Tap targets (Reviews, Contact, Footer; 390, 820, 1440 px) | None under 44 px |
| Contrast (Reviews and Footer, computed colour on effective background) | Minimum 5.32:1 |
| Contrast (Contact copy, measured over the rendered photograph with text hidden) | Minimum 7.05:1 |
| Contact links | `tel:+919818749172` ×2, `sms:` ×1, directions → `google.com/maps/dir/?api=1&destination=J4W4%2BP4%20Delhi`, Google reviews → `maps/search/?api=1&query=Singh+Tour+%26+Travels`, all `target=_blank rel="noopener noreferrer"`; WhatsApp absent (flag off) |
| Keyboard | Tab order: Read Google reviews → call number → Plan your journey → Text us → plaque phone → Get directions → Photo credit → footer. Outlines 2 px gold-light on forest, forest on the plaque, brick on ivory |
| Credits UX | Auto-open on desktop; closed on mobile; `#credits` deep link and the "Photo credit" tag both open it on mobile; privacy stays closed |
| Credit accuracy | Footer entries equal hero + 12 places + Harsil + Amber = 15, zero duplicate source links; Cursor's Rishikesh / Kedarnath / Vaishno Devi credits correct (CC BY-SA 4.0 / Public domain text / CC0 deed linked) |

Not verified: real iOS Safari or Android hardware (all device runs are Chromium emulation); Lighthouse (Codex owns it); WebKit scroll-linked entrances (`animation-timeline: view()` is Chromium and Safari 26+; elsewhere content shows without the entrance, tested by reduced-motion and static captures); the two engineering Google Docs (unreadable, see the assessment).

## Screenshots (`design/final-screenshots/`)

Before (integration checkpoint): `before-closing-desktop-1440.jpg`, `before-closing-mobile-390.jpg`.
After: `after-closing-desktop-1440.jpg`, `after-closing-tablet-820.jpg`, `after-closing-mobile-390.jpg` (reduced-motion full closing); `scrolled-contact-desktop-1440.jpg`, `scrolled-footer-desktop-1440.jpg`, `scrolled-contact-mobile-390.jpg`, `scrolled-reviews-mobile-390.jpg` (real scrolled frames).
Whole-site evidence for the assessment: `site-hero-desktop.jpg`, `site-about-desktop.jpg`, `site-atlas-desktop.jpg`, `site-amber-desktop.jpg`, `site-amber-atlas-mobile.jpg`, `site-hero-about-mobile.jpg`.

## Files changed

`src/components/Reviews.tsx`, `Contact.tsx`, `Footer.tsx`; `src/app/closing.css`; `src/lib/credits.ts`; `scripts/test-credits.mjs`; `package.json` (one line: `test:credits` → `tsx`); `CREDITS.md`; `design/final-design-assessment.md`, `OWNER-CHECKLIST.md`, `MAINTENANCE.md`, `final-implementation-record.md`, `final-screenshots/`.

## Handoff notes

- Cursor's C-findings (left edges, Atlas map, Amber interlude, nav order, heading scale) are in the assessment. If the Amber interlude is removed or replaced, delete or update its entry in `FILE_CREDITS`; `test:credits` will tell you.
- `public/images/v2/contact-map.svg` and most legacy files in `public/images/*.jpg` and `public/images/v2/` are no longer referenced by `src/` (spot-checked: contact-map.svg, agra-taj.jpg, kashmir-dal.jpg, jaipur-amber.jpg, ladakh-road.jpg). `public/images/hero-himalaya.jpg` **is** still used as the Open Graph image in `layout.tsx`, and `jaipur-amber-opt.jpg` is the Amber interlude: keep both. A clean-up commit could delete the rest; I did not remove them.
