# Singh Tour & Travels — Phase 3 design system (v4-premium)

Condensed working copy for implementation. Full 17-section spec is archived in project threads; **this file is the build contract** for Phase 4+.

---

## 1. Facts & owner confirmation

| Item | Status | Value / note |
|------|--------|----------------|
| Legal / brand name | Verified | Singh Tour & Travels |
| Hindi name | Verified | सिंह टूर & ट्रेवल्स |
| Category | Verified | Travel agency |
| Address | Verified (Maps) | 1457, TC Camp Tilaknagar, Raghubir Nagar, Tagore Garden Extension, Delhi 110027 |
| Short address | Verified | Tagore Garden Extension, Delhi 110027 |
| Plus Code | Verified | J4W4+P4 |
| Phone (display) | Verified | +91 98187 49172 |
| Phone (`tel:`) | Verified | +919818749172 |
| Hours | Owner-confirmed V5 | Prefer WhatsApp; no 24-hour phone claim (`business.hours`) |
| Google rating | Owner to confirm before public launch | 4.6 · ~30 reviews shown in the current demo; live figures may differ |
| Service model | Owner-confirmed V5 | Suzuki Ertiga only; max **6** travellers on the enquiry form |
| WhatsApp channel | Owner-confirmed | On by default (`config.ts` / `NEXT_PUBLIC_WHATSAPP_E164=919818749172`); Call secondary |
| Telegram inquiry delivery | Owner to confirm | `TELEGRAM_ENABLED` + bot token |
| Hero road LCP (`hero-road-*.jpg`) | Owner to confirm | Commons source + caption (files in `public/images/v2/`) |
| Registered / trade styling | Owner to confirm | Signage, GST, fleet names |
| Final Hindi hero subline | Owner to confirm | Draft below aligned to headline direction |

**Do not invent** vehicle models, rates, packages, or driver roster. Enquiry form captures preference only.

---

## 2. Brand & logo

| Verdict | Mark | Use |
|---------|------|-----|
| **Primary** | **B — Milestone** | Header compact mark, favicon basis, app icon, milestones on map UI |
| **Secondary** | **A — Shirorekha road** | Footer, print, wide headers, bilingual lockups |

Artwork: `design/logos/b-milestone.svg`, `design/logos/a-shirorekha-road.svg`.  
React: `MilestoneMark`, `ShirorekhaMark` in `src/components/icons/`.

Charbagh grid (V3) is **deprecated** for customer-facing chrome; keep only if a legacy section needs continuity.

---

## 3. Typography

**Pairing:** **Bricolage Grotesque** (Latin display + UI) + **Yatra One** (Hindi display accents).

| Role | Family | Notes |
|------|--------|--------|
| Display (Latin) | Bricolage Grotesque | `font-variation-settings: "wdth" 110` on hero / large display (~wider feel) |
| Text (Latin) | Bricolage Grotesque | `wdth` 100, weights 400 / 500 |
| Hindi display | Yatra One | Hero subline, milestone cap, secondary wordmark |
| Hindi body | Bricolage or system fallback | Long Hindi copy: prefer Mukta/Bricolage if subset added later |

**Self-host budget (~4 files, ~90 KiB):**

| File | Role |
|------|------|
| `bricolage-display-500-w110.woff2` | Display |
| `bricolage-text-400.woff2` | Body |
| `bricolage-text-500.woff2` | Medium labels |
| `yatra-one-hi.woff2` | Hindi display |

Licenses: `public/fonts/OFL-bricolage.txt`, `OFL-yatra.txt`.

**Scale (base 17px, line-height 1.6):**

- Hero display: `clamp(2.35rem, 9vw, 2.85rem)` mobile → `clamp(3.25rem, 6.5vw, 6rem)` desktop, `line-height` ~1.02–1.05
- Section titles: `clamp(1.75rem, 4vw, 2.75rem)`
- Labels: 13px / 0.8125rem uppercase, `letter-spacing: 0.06em` (use **gold-deep** on ivory, **gold-light** on forest)
- Minimum UI text: 15px on interactive controls

---

## 4. Colour tokens

| Token | Hex | Usage |
|-------|-----|--------|
| `--ivory` | `#F6F1E7` | Page background, milestone body |
| `--sand` | `#ECE4D3` | Alternate panels |
| `--forest` | `#1F3B2D` | Primary text on light, primary buttons |
| `--forest-deep` | `#14271E` | Dark sections, caption bars |
| `--garden` | `#2F5A44` | Button hover, plinth accent |
| `--charcoal` | `#1E2120` | Body copy |
| `--stone` | `#4F544F` | Secondary copy |
| **`--brick`** | **`#A9471F`** | **Milestone cap, Hindi wordmark, route emphasis (Phase 3)** |
| `--gold` | `#B08D57` | **Decoration only** — rules, map strokes, charbagh corners (legacy) |
| `--gold-deep` | `#7D5E2C` | **Text** — nav links, labels on ivory |
| `--gold-light` | `#D9BC85` | Small text on forest (AA) |
| `--mist` | `#C9D3C9` | Muted on dark |
| `--hairline` | `#D9CFBC` | Borders, dividers |

**Rules:** Never set long body text in `--gold`. Brick is not a default link colour; reserve for brand + map wayfinding.

---

## 5. Spacing & layout

| Token | Value |
|-------|--------|
| `--header-h` | `56px` |
| `--bar-h` | `64px` (mobile sticky Call bar) |
| Section vertical rhythm | `py-16` md `py-24` (64 / 96px) |
| Content max width | `max-w-6xl` (72rem), gutters `px-4` / `md:px-8` |
| `scroll-padding-top` | `header-h + 16px` |
| Touch targets | ≥ `44px` (`min-h-11`) |
| Safe area | `env(safe-area-inset-*)` on fixed chrome |

---

## 6. Buttons & controls

| Variant | Style |
|---------|--------|
| Primary | `bg-forest text-ivory`, hover `bg-garden`, rounded-sm, `min-h-11` |
| Secondary | Ivory/forest outline or text link with underline |
| Press | `.btn-press` active `transform: scale(0.97)` (Emil) |
| Focus | `2px solid forest` on light; `gold-light` on dark |

Forest CTA copy examples: **Call**, **Plan a journey** (no “Book now” with fake pricing).

---

## 7. Motion (Emil Kowalski–aligned)

| Token | Value | Use |
|-------|--------|-----|
| `--ease-out-quint` | `cubic-bezier(0.22, 1, 0.36, 1)` | Reveals, link underlines, header show |
| `--ease-inout-cubic` | `cubic-bezier(0.65, 0, 0.35, 1)` | Hero clip, map draw |
| `--ease-sheet` | `cubic-bezier(0.32, 0.72, 0, 1)` | Mobile sheets |
| `--ease-std` | `cubic-bezier(0.4, 0, 0.2, 1)` | Generic |
| Button press | `120ms ease-out` | scale 0.97 |
| Header hide | `240ms` out-quint | scroll down > 80px |
| Reveal | `600ms` out-quint translate 16px | section enter |
| Hero clip | ≤ `900ms` in-out cubic | once per load |
| `prefers-reduced-motion` | collapse to instant / static | mandatory |

No Lenis, hero video, or WebGL on default mobile budget.

---

## 8. §10.1 Navigation

- **Position:** fixed top, ivory opaque background; **hide on scroll down** after ~80px, show on scroll up (unless menu open).
- **Height:** `var(--header-h)`.
- **Left:** `MilestoneMark` (compact) + optional Latin single line at md+.
- **Desktop links:** Destinations · Routes · Plan · Contact — **colour `gold-deep`**, underline on hover/focus (`link-underline`).
- **Right:** primary **WhatsApp** (`wa.me` via `primaryContactHref`); Call secondary.
- **Mobile:** WhatsApp + menu sheet; Escape closes; body scroll locked when open.
- **Scrolled:** `border-b hairline`.
- **Do not** hide WhatsApp when disabled (omit control entirely; never CSS-hide a dead link).

---

## 9. §10.2 Hero

**Approved headline (visual + sr-only h1):**

> **Every journey, made yours.**

**Rejected headline:** “Car and driver from Tilak Nagar, Delhi” (too narrow for brand hero).

**Supporting copy (car-and-driver, no fleet/prices):**

- Latin (desktop body): *Car and driver from West Delhi — planned around your stops, dates, and pace.*
- Hindi (subline, draft): *गाड़ी और ड्राइवर, आपके हिसाब से।*
- Utility line above headline: Delhi local time (no weather API).
- CTAs: **Plan a journey** → `#plan`; honesty line: no prices online; concept demo where applicable.

**Layout:**

- Mobile: LCP road/destination photograph **above or beside** headline; type on ivory band.
- Desktop: ~40/60 split text / image; single LCP URL per breakpoint (`hero-road-mobile-828`, `hero-road-desktop-lcp`).
- Display type: Bricolage wdth ~110, forest colour.
- Clip/scale reveal ≤ 900ms; reduced motion shows static.

---

## 10. Photography

- **Source:** Wikimedia Commons (or owner-supplied later). **Not** claimed as Singh fleet/staff/premises unless owner provides.
- **Treatment:** Warm colour, cinematic crop; caption bar ≥ 80% forest-deep behind text (never raw photo text).
- **Hero:** Road/journey mood north from Delhi; geo-correct subjects.
- **Gallery:** Place-first naming; hover crossfade desktop; snap cards mobile.
- **Performance:** Art-directed JPEG/WebP/AVIF; one `fetchPriority=high` LCP; no autoplay video.

### Commons credits (current `public/images/v2/`)

| File | Subject | License | Author |
|------|---------|---------|--------|
| `delhi-humayun.jpg` | Humayun's Tomb | CC0 | Komal Sambhudas |
| `hero-golden-temple-night.jpg` | Golden Temple, Amritsar | CC BY-SA 4.0 | Marsmux |
| `agra-taj.jpg` | Taj Mahal | CC BY-SA 4.0 | Yann; edit King of Hearts |
| `jaipur-hawa.jpg` | Hawa Mahal | CC BY-SA 4.0 | Marcin Białek |
| `jaipur-amber.jpg` | Amber Fort | FAL | A.Savin |
| `delhi-india-gate.jpg` | India Gate | CC BY-SA 4.0 | Nikhilb239 |
| `shimla-ridge.jpg` | Shimla Ridge | CC BY-SA 4.0 | Tanweer Morshed |
| `manali-kullu.jpg` | Kullu Valley | CC BY-SA 4.0 | UnpetitproleX |
| `ladakh-pangong.jpg` | Pangong Tso | CC BY-SA 4.0 | KennyOMG |
| `leh-palace.jpg` | Leh Palace | CC BY-SA 4.0 | Deepank Ranka |
| `rishikesh-jhula.jpg` | Lakshman Jhula | CC BY-SA 4.0 | Snehrashmi |
| `haridwar-aarti.jpg` | Har Ki Pauri aarti | CC BY 2.0 | Ramesh Lalwani |
| `kedarnath.jpg` | Kedarnath Temple | Public domain | Shaq774 |
| `vaishno-devi-night.jpg` | Vaishno Devi (night) | CC0 | Baap8969 |
| `kashmir-dal.jpg` | Dal Lake shikara | CC BY-SA 2.0 | Fulvio Spada |
| `contact-map.svg` | West Delhi illustration | Demo | — |
| `hero-road-*.jpg` | **TBD** | **Owner to confirm** | Add row when sourced |

Canonical list also mirrored in `CREDITS.md`.

---

## 11. Accessibility & QA (carry forward)

- AA contrast pairs on ivory and forest-deep.
- Single page h1; decorative duplicate headlines `aria-hidden`.
- `lang="hi"` on Hindi strings.
- `en-IN` date presentation in planner.
- Sticky map / Call bar: Playwright coverage at 390×844 and landscape (see `DESIGN-NOTES.md`).
- Inquiry: honeypot, rate limit, honest Telegram demo vs live.

---

## 12. Phase 4+ pointers

When building new sections, import tokens from this doc into `globals.css` (`--brick`, Bricolage/Yatra `@font-face`) before section JSX. Swap `Wordmark` → `MilestoneMark` in `Header` when implementing §10.1. Update hero strings in `Hero.tsx` to headline above when approved by owner.
