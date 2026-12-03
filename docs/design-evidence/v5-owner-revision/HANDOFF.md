# V5 owner revision — handoff

**Branch:** `v5-owner-revision`  
**Commit:** `f26109a`  
**Base:** `v4-integration` @ `99a99cea742c6e7116d2abcaad4fbfc884273027` (ancestor verified)  
**Owner preview:** https://singh-tour-travels-git-v5-own-f74348-manpreetsm2-1762s-projects.vercel.app  
**Vercel deployment:** https://vercel.com/manpreetsm2-1762s-projects/singh-tour-travels/HvAefJfdRqzszo2z8V5avdgb3RUJ  
**Owner:** Cursor (frontend). Codex owns final integration/deploy.  
**Scope note:** Preview only — does not modify V4 integration or V1 production.

## Completed visual changes

- Hero: regenerated Rohtang derivatives (incl. 2560w), simpler copy/CTAs, WhatsApp-first (SMS fallback), no 24-hour claims, no rating strip.
- Brand: milestone emblem removed; provisional ST square monogram + typographic wordmark; favicons updated.
- About: compact intro + three facts (Ertiga, Delhi base, messaging). Ledger/panel removed.
- Services: Ertiga-only messaging; how-it-works updated.
- Destinations: uniform card grid (2/3/4 cols); mobile horizontal region rows retained; stage crossfade waits for decode (no empty flash).
- Suggested journeys list replaces SVG atlas; Amber Fort interlude removed.
- Reviews: authentic Google quotes (themes ledger removed).
- Contact: concise Get in touch; WhatsApp-first; no hero bookend / milestone plaque.
- Footer: compact brand/nav/find-us + collapsed credits/privacy.
- Planner: fleet radios removed; factual Ertiga note; enquiry max travellers = 8 (not a capacity claim).

## Removed / consolidated

| Removed | Replacement |
| --- | --- |
| Amber Fort `WindowOpens` + assets | Direct Destinations → Journeys |
| Abstract SVG Atlas (`RoutesMap` / `NorthMapSvg`) | `SuggestedJourneys` |
| Milestone brand panel / oversized ST marks | `BrandMark` + wordmark |
| Review themes ledger | Quoted reviews |
| Sedan / SUV / Tempo choices | Ertiga fact |
| 24-hour call claims | WhatsApp-first messaging copy |

## Logo alternatives (owner review)

Open `docs/design-evidence/v5-owner-revision/logo-alternatives.html`

1. **A — Square monogram (provisional on site)**  
2. **B — Typographic wordmark only**  
3. **C — Bilingual English + Hindi lockup**

None is claimed as approved.

## Business corrections

- One vehicle: Suzuki Ertiga.
- WhatsApp primary via `NEXT_PUBLIC_WHATSAPP_ENABLED` + `NEXT_PUBLIC_WHATSAPP_E164` (off until confirmed). SMS/call remain.
- No invented hours, seating, prices, or fleet.
- Hindi spelling unchanged (`ट्रेवल्स`).

## Verification

- `npm run lint` — pass  
- `npm run typecheck` — pass  
- `npm run build` — pass  
- `test:map`, `test:credits`, `test:destination-scroll`, `test:planner-logic` — pass  
- `test:planner-ui` — updated for journeys / Ertiga / traveller max  

Evidence: `docs/design-evidence/v5-owner-revision/` (`verify.json`, screenshots).

Mobile page height @390 ≈ **15.4k px** (was ~17–22k on prior builds).

## Owner confirmations still needed

1. Confirm WhatsApp number / enable `NEXT_PUBLIC_WHATSAPP_ENABLED=true`.  
2. Choose logo A / B / C (or supply artwork).  
3. Confirm enquiry traveller max (currently 8) and how larger groups should be handled.  
4. Supply genuine Ertiga photographs when available.  
5. Confirm Hindi spelling and any published hours.  
6. Approve removal of concept-demo disclosures for production.

## Codex integration notes

- Merge `v5-owner-revision` into integration; do not deploy from this branch alone.
- Env: leave WhatsApp disabled until owner confirms E164.
- Atlas/Amber assets and components are deleted — do not reintroduce from older branches without review.
- Planner API still accepts legacy `vehiclePreference` string; UI no longer sets fleet values.
