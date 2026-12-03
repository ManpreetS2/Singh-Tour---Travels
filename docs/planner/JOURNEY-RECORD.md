# Customer journey and enquiry: release record

Branch `v4-planner-final`, from `v4-integration` (`56b7053`). Measured 3 December 2026 against a local webpack production build with Telegram unset. The first planner build is recorded in [DESIGN-RECORD.md](DESIGN-RECORD.md).

## Defects confirmed on the checkpoint and fixed

| Defect | Fix |
|---|---|
| Enter, or the phone keyboard's next key, in pickup, name, phone or travellers **sent the enquiry** | Enter moves to the next field; only email, the last field, sends |
| The 200-character destination limit allowed only 9 of the 12 places beside 3 long typed ones, and the Atlas then said "already in your trip" | One 300-character limit shared by the store and the API (`MAX_DESTINATION`) |
| Reordering stops did not reorder the Destinations tray | `moveStop` keeps both in the same order |
| Links to `#plan` stopped a double header height short (160 / 184px) | `section.tp` drops the extra `scroll-margin-top` |
| Typing 45 travellers showed and texted "4" | The typed number stays visible, with the 40 limit and a call/SMS route |
| The SMS summary carried the customer's phone and email | `formatTextSummary` leaves both out |
| With pickup cleared, the SMS still said "Pickup: Delhi" | "Pickup: to be confirmed" |
| Pasted numbers with dots or invisible direction marks were rejected; foreign numbers got a generic error | Marks are stripped; foreign numbers are told to call or SMS |
| A restored date already in the past was not flagged | Complete but impossible dates show their error at once |
| Reloading after a confirmed send invited a second copy | A digest-only receipt keeps "Enquiry sent" for the tab |
| A slow send gave no sign of life; "Clear trip" stayed available mid-send | Notice after 6s; clearing is hidden while sending |
| At 200% text on a 320px phone, "Tempo traveller" overflowed | Vehicle options wrap into fewer columns |

## Experience changes

- A step bar (Route, Dates, People, Contact, and Review below 1024px) marks the current step and what is still missing. All four steps stay on one page.
- Below 1024px each step ends in a "Next" button. If something is missing it shows the errors and focuses the first.
- Each fact in "Your journey" is an edit link back to its field.
- The phone field reads back the callback number as it will be sent.
- The summary footer can clear the trip alone or the contact details too, and offers "Plan another trip" after a send.
- The SMS summary can be read and copied before opening Messages.

## Enquiry outcomes

| Situation | What the customer is told | Covered by |
|---|---|---|
| Confirmed delivery (simulated) | Sent; stays so after reload; the same details cannot be sent twice | `test:planner-ui`, `test:inquiry-delivery` |
| Demo mode | Not sent to the business; Call and SMS | both, plus the real unconfigured server |
| Channel error or 8s channel timeout | Not delivered, `mode: "live"` | `test:inquiry-delivery` |
| No answer in 15s, or dropped connection | Could not confirm; call or SMS; sending again may duplicate | `test:planner-ui` |
| Over 6s | Still sending; Call and SMS work | `test:planner-ui` |
| Offline, 429, 500, 400 field errors, unrecognised reply | Specific message; fields keep their values | `test:planner-ui` |
| Double click while sending, or after a send | One request | `test:planner-ui` |
| Honeypot filled; sixth request in a minute | Channel never called; 429 | `test:inquiry-delivery` |

Codex's request safeguards are unchanged. **No real message or Telegram request was sent**: channel outcomes use a mocked `fetch`.

## Interface changes for other branches

Storage key `stt-planner-v4` and schema version 1 are unchanged, as are existing store writer names.

| Change | Effect |
|---|---|
| `inquiry.ts` exports `MAX_DESTINATION` (300, was 200); store `DEST_MAX` equals it | `test-planner-destinations.mjs` section 13 updated: a third 40-character custom place now fits |
| `moveStop` also reorders `placeIds` and `customDestination` | The tray follows the planner order; typed places still list after listed ones |
| `clearTrip({ forgetContact })` | Default still keeps contact details |
| Stored months outside the month list are dropped | Corrupt or old values no longer render |
| `formatTextSummary(payload)` is what SMS, copy and preview use | `formatInquiryMessage` (business channel) still includes contact details |
| New `sessionStorage` key `stt-inquiry-receipt` (length and hash of the sent payload) | `useInquirySubmit` now also returns `forget` |
| `section.tp { scroll-margin-top: 0 }` | Planner only |
| `test-planner-ui.mjs` accepts `TEST_BROWSER=webkit` | Needs Playwright's WebKit installed |

## Design resources

| Resource | Principle applied | Files |
|---|---|---|
| Emil Kowalski `break-ui` and `mobile-native`, https://github.com/emilkowalski/skills (`f2a50de`) | Worst-case values at real limits; 320px and enlarged text; 16px fields; `enterkeyhint` that matches what the key does; press feedback; reduced motion | `TripPlanner.tsx`, `planner.css`, tests |
| UI UX Pro Max, https://github.com/nextlevelbuilder/ui-ux-pro-max-skill (`9ef93c0`), rows listed in the design record | Focusable error summary, recovery path, confirmed submit status, focus not obscured | `JourneyLedger.tsx`, `focus.ts` |
| Taste Skill, https://github.com/leonxlnx/taste-skill (`952435f`) | One system of controls; no invented limits, rates or promises | `planner.css`, copy |
| https://www.blacklane.com/en/ (homepage booking widget, desktop; the phone view sat behind a consent dialog that was not accepted) | Labelled route and date fields, a visible trip-type switch, one primary action | Confirmed the current hierarchy; nothing copied |
| https://wheely.com/en (homepage only, desktop and phone) | No web booking form was visible | No decision rests on it |

Rejected: a hide-and-show wizard (it hides answers and complicates back navigation); a second fixed bar on phones (the site already has Call/SMS); animated step transitions beyond scrolling and focus; any new dependency.

## Before and after

"Before" is the integration checkpoint `56b7053`.

| | Before | After |
|---|---|---|
| Phone, form | ![](screenshots/final/before-phone-form.jpg) | ![](screenshots/final/after-phone-form.jpg) |
| Phone, review | ![](screenshots/final/before-phone-review.jpg) | ![](screenshots/final/after-phone-review.jpg) |
| Desktop, form | ![](screenshots/final/before-desktop-form.jpg) | ![](screenshots/final/after-desktop-form.jpg) |
| Desktop, review | ![](screenshots/final/before-desktop-review.jpg) | ![](screenshots/final/after-desktop-review.jpg) |

Over the traveller limit, phone: ![](screenshots/final/after-phone-limits.jpg)

## Verification

| Check | Result |
|---|---|
| `npm run lint`, `npm run typecheck`, `npm run build` | Pass |
| `npm test` against the production build | Pass |
| `test:planner-ui`, Chromium and Playwright WebKit | 34 checks pass in each |
| Journey at 390px and 1440px: services → destinations → atlas → planner → outcome → fallback | Pass |
| axe-core 4.14.1, `#plan`, 8 states at 390px and 1440px | 0 violations; contrast on some layered backgrounds and the −/+ names left for manual review |
| Keyboard Tab at 390×844 (40 stops), 1440×900 and 1280×640 (36) | No stop fully hidden behind fixed chrome |
| Worst case at 320, 390, 844×390, 1024×640, 1440×600: 12 places and 3 long typed ones, Gurmukhi, Arabic-script and emoji text, 6 travellers, 500-character note | No horizontal overflow; no control under 24px |
| Input text size | No field on the page computes under 16px |
| Typing, 4× CPU slowdown | About 30ms of task time and 4ms of script per key; the store was not split further |

### Payload and LCP

Compared with the checkpoint on the same machine: HTML 92.2 → 93.9 KB gzipped, script 212.6 → 214.2 KB, transfer 396 → 400 KiB. Lighthouse 12.8.2 mobile, three alternating runs:

| | Checkpoint | This branch |
|---|---|---|
| LCP, simulated | 3.27 / 3.38 / 3.37 s | 3.22 / 3.37 / 3.38 s |
| LCP, applied (DevTools) throttling | 1.61 / 1.60 / 1.60 s | 1.63 / 1.62 / 1.61 s |
| Accessibility score / CLS | 100 / 0 | 100 / 0 |

The planner's earlier simulated regression (about 0.15–0.3s over `v4-premium`) is not recovered here; this pass adds no measurable change. The remaining lever is `experimental.inlineCss`, a site-wide setting left to the production owner.

## Owner confirmations

Confirmed for V5 (3 Dec 2026):

1. Enquiry form takes **1–6** travellers; larger groups are asked to message or call. Frontend clamp + `/api/inquiry` both enforce the cap.
2. Vehicle is **Suzuki Ertiga only** (no Sedan / SUV / Tempo choices).
3. WhatsApp is the primary contact channel (`+91 98187 49172`); Call is secondary. Prefill opens a draft for the customer to review — opening the link does not confirm delivery.

Still open:

4. Indian mobile numbers only; visitors from abroad call or message. Whether the business serves them by another channel is unknown.
5. Up to 3 typed destinations and a 500-character note.
6. Telegram recipient, retention and access before live delivery; whether the host can enforce a shared rate limit.
7. Reply timing / published hours if any.

## Integration notes

- `v4-design-final` (`9b1d2d1`) changes no file this branch changes.
- `v4-ui-polish` (`7012549`) branched before the planner was integrated. A two-dot diff against the checkpoint therefore shows planner files as removed; **merge it, do not copy its tree**. Its own commit shares no file with this branch.

A local rehearsal merged `52f1e16` with `v4-integration` (`637d759`), `v4-design-final` (`9b1d2d1`) and `v4-ui-polish` (`7012549`), in that order: no conflicts, the production build passed and `npm test` passed against it. A 390px check showed the planner step bar and the site's bottom Call/SMS bar not overlapping. The rehearsal was not pushed.

Seen during the journey runs, outside the planner and left unchanged:

- The Services handoff lands about 51px low, because the status text in `ServicesChoice` renders after the scroll.
- The Atlas Golden Triangle adds "Delhi" as a stop while the pickup is also Delhi.
- Content shows faintly through the translucent site header.
- Other sections still receive both `scroll-padding-top` and the global `section[id]` scroll margin.

## Not tested

Live Telegram delivery, a physical iPhone or Android (including the on-screen keyboard and the `sms:?body=` link), screen readers, real browser autofill (checked by markup review only: the hidden spam trap is not named like a profile field, and contact fields carry `autocomplete` values) and Firefox.
