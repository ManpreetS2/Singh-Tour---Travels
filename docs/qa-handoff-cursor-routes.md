# QA handoff — visual & interaction (independent)

**Auditor:** Cursor routes session (post-implementation QA only)  
**Inspected branch:** `v4-cursor-routes` @ `46e77aa`  
**Integration branch:** `v4-integration` **not published** on origin at audit time  
**Also seen on origin:** `v4-claude-closing` @ `0982339` (not audited in depth; no edits made)  
**Method:** Playwright Chromium + WebKit, live preview at `localhost:43123`, Emil Kowalski mobile-native / review-animations / Taste Skill checks  
**Evidence:** `docs/qa-evidence/` (`raw-metrics.json`, `run-qa.mjs`, `screenshots/qa-*.png`)  
**Scope rule:** No code changes on Codex integration surfaces; findings only.

---

## Verdict

Scrolling through Destinations / Atlas is **stable** in both directions on Chromium and WebKit (0 negative jumpbacks in wheel probes). Desktop Destinations and Atlas read as **premium editorial** work.

**Not release-ready on mobile** until the dual fixed-bottom bars conflict is fixed: the trip bar is fully covered by Call/SMS.

---

## Release-blocking

### RB1 — Mobile trip bar occluded by Call/SMS bar
When a destination is added on ≤1023px, `.c2-bar` (`z-index: 40`, `bottom: 0`) and `.mobile-sticky-bar` (`z-50`, `bottom: 0`) occupy the same strip. `elementFromPoint` at the trip-bar center returns the Call/SMS chrome. Body only reserves one `--bar-h` (`64px`).

| Evidence | Path / metric |
| --- | --- |
| Screenshot | `docs/qa-evidence/screenshots/qa-mobile-dual-bars-overlap.png` |
| Bottom clip | `docs/qa-evidence/screenshots/qa-mobile-bars-bottom-clip.png` |
| Measure | trip `{top:776,h:68,z:40}` vs call `{top:780,h:64,z:50}` · overlap **64px** · `bodyPb: 64px` |

**Files:**  
`src/app/destinations.css` (`.c2-bar`, `.s4c2` padding)  
`src/components/MobileStickyBar.tsx`  
`src/app/globals.css` (`--bar-h`, `html.sticky-bar-ready body` padding)  
`src/components/Destinations.tsx` (bar render)

**Suggested fix direction (Codex):** Stack trip above call (`bottom: calc(var(--bar-h) + env(safe-area-inset-bottom))`), merge into one chrome, or hide Call/SMS while trip bar is active — and reserve **combined** height in `padding-bottom` / `scroll-padding-bottom`.

**Guidance:** Emil mobile-native §7 (safe-area + bottom chrome); Taste: one clear primary action surface.

---

## Important

### I1 — Atlas listbox keyboard: selection moves, focus does not
`role="listbox"` uses `aria-activedescendant` + arrow handlers, but options are native `<button>`s (tabbable). Arrow keys change `aria-selected` while `document.activeElement` stays on the first focused option.

**Files:** `src/components/RoutesMap.tsx` (`onListKeyDown`, option buttons ~L165–184)

**Fix direction:** Roving `tabIndex` on options (`0` selected / `-1` others) and move focus on arrow, **or** make options non-tabbable and keep focus only on the listbox.

### I2 — Planner / form inputs under 16px on mobile
`#plan` text/tel/email/select compute to **14px** → iOS Safari focus-zoom risk (Emil mobile-native §4).

**Files:** planner form styles (Claude / integration ownership — likely planner section CSS/components under `#plan`).

### I3 — Missing mobile-native baselines on controls
Sampled `button`/`a`: `touch-action: auto`, `user-select: auto`. Atlas chip scroller `.atlas-list` is `overflow-x: auto` with `touch-action: auto` (prefer `pan-y` for horizontal tracks — Emil §9).

**Files:** `src/app/atlas.css` (`.atlas-list` mobile block), global control styles in `src/app/globals.css`, `src/components/Header.tsx` controls.

### I4 — Section narrative order vs nav
Main order: `destinations` → `plan` → `window-opens` → `routes`. “Routes” in the header jumps past the planner and cinematic bridge. Not a scroll bug, but weakens Destinations→Atlas continuity.

**Files:** `src/app/page.tsx` / `PlannerIsland` / `BelowFold` composition (integration ownership).

### I5 — Dev 404 chunk noise
Console: missing `/_next/static/chunks/src_components_*.js` during audit (likely HMR). Re-check on production build; ignore if absent after `next build`.

### I6 — Atlas label contrast / map empty field
Desktop map: inactive labels are small/low-contrast on forest; large unused field right of lit Golden Triangle nodes. Premium enough, but labels fail a strict a11y glance test.

**Files:** map SVG / label props in `RoutesMap.tsx` (`labelMinPx={12}`), atlas map CSS.

---

## Optional polish

| ID | Finding | Files / notes |
| --- | --- | --- |
| O1 | Destinations block ~6886px (`c3-low` ~5766px) — long for Taste “one section / screen”; editorial OK if intentional | `Destinations.tsx`, `destinations.css` |
| O2 | Single `theme-color: #14271E` (no light/dark pair) | metadata / layout |
| O3 | `overscroll-behavior: auto` on `html` — fine for marketing doc scroll; only tighten if nested scroll fights | Emil §6 |
| O4 | WindowOpens → Atlas is a hard cut (cream photo → forest). Acceptable cinematic beat; could soften with a short bridge tone | `WindowOpens.tsx`, `globals.css` `.window-opens` |
| O5 | Firefox Playwright browser not installed in this environment — not a product defect | QA env limit |
| O6 | Hero image slight absolute bleed past viewport edges — intentional crop; `scrollWidth` stays clean | `Hero.tsx` |
| O7 | Atlas path draw already respects reduced motion (`transition-duration ≈ 0`) — good | `atlas.css`, `RoutesMap.tsx` |

---

## Confirmed healthy

- **Scroll stability** Destinations & Routes, down + up: `negDown: 0`, `jumpDownWhileUp: 0` (Chromium 1440 / 390; WebKit destinations probe).
- **No document horizontal overflow** at 320–1920 (`scrollWidth === clientWidth`).
- **No Atlas CTA vs fixed-bar geometry hits** when trip bar hidden (collision audit empty).
- **Hover gating** present for Atlas / many Destinations controls: `@media (hover: hover) and (pointer: fine)`.
- **`prefers-reduced-motion`** rules present (11 media blocks counted); Atlas path animation short-circuits.
- **viewport-fit=cover** + safe-area usage in header / several paddings.
- **Destinations add-to-trip** works; filters clickable; trip state updates.
- **Desktop Destinations + Atlas** visually meet luxury brief (forest / ivory / gold, editorial type, real photography).

---

## Guidance applied

| Resource | Applied to |
| --- | --- |
| Emil `mobile-native` | RB1 safe-area/bottom chrome; I2 16px inputs; I3 touch-action / user-select / chip `pan-y`; theme-color note |
| Emil `review-animations` | No `transition: all` / `ease-in` hits in Atlas·Destinations sample; reduced-motion honored on route paths; keyboard frequency → keep Atlas motion minimal (already selection-driven, not scroll-hijack) |
| Taste Skill (place/service) | Photo-led Destinations, calm Atlas (no WebGL/scroll scene), equal-edge editorial framing; flag overlong Destinations stack (O1) |

---

## Screenshot index

| File | What it shows |
| --- | --- |
| `qa-desktop-hero.png` | Hero |
| `qa-desktop-destinations.png` | S4 light-table stage |
| `qa-desktop-dest-collection.png` | Lower collection |
| `qa-desktop-atlas.png` | S5 desktop |
| `qa-desktop-atlas-map-crop.png` | Map crop / labels |
| `qa-desktop-window-opens.png` | Amber Fort bridge |
| `qa-desktop-window-to-atlas-transition.png` | Bridge → Atlas cut |
| `qa-mobile-dual-bars-overlap.png` | **RB1** Call/SMS covering trip |
| `qa-mobile-bars-bottom-clip.png` | **RB1** bottom strip |
| `qa-mobile-atlas.png` / `qa-mobile-atlas-with-trip.png` | Mobile Atlas |
| `qa-matrix-*-w*.png` | 320–1920 Destinations + Atlas matrix |
| `qa-webkit-destinations.png` | WebKit spot check |

---

## Integration notes for Codex

1. Fix **RB1** before any mobile preview sign-off.  
2. Re-run scroll probe after bottom-chrome changes (padding changes can reintroduce jump).  
3. When `v4-integration` lands, re-QA only conflict surfaces: `page.tsx`, planner island order, sticky bars, destinations/atlas CSS.  
4. Do not regress Atlas non-sticky layout or Destinations `overflow-anchor` / reserved `.s4c2` padding while fixing bars — stack bars instead of removing trip-bar height reservation.  
5. Owner still owes confirmation on rating/fleet/WhatsApp claims (unchanged; not re-litigated here).
