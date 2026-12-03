# Trip planner: design-resource record and handoff

Branch `v4-claude-planner`, from `v4-premium` (`0ff655d`). Measured 2 December 2026.

Later changes to the journey, enquiry handling and shared interfaces are in [JOURNEY-RECORD.md](JOURNEY-RECORD.md), which supersedes this file where they differ.

## What changed

The sentence-style planner became a journey configurator: four steps (route, dates, travellers and car, your details), each marked with a small highway milestone from the brand mark, beside a dark "Your journey" summary that draws the route as a road. On desktop the summary stays in view; on phones it follows the form and ends in Send, SMS and Call.

## Design resources

### Not available

| Resource | Result |
|---|---|
| Google Doc `1d148V6uLbkHy-gMT6BAwbumZUVLPXNmPUqbq0RhfPdk` | **Not read.** It returned 401 and the Drive connector was not authorised. Nothing below is attributed to it. |
| https://sitereel.ai/ | Not viewed: TLS certificate error, not bypassed. |
| https://layers.to/ | Captured but not used for any decision. |

Google Doc https://docs.google.com/document/d/1JQBR4G0qatpcC-b_iKq04ihTwqojlsKd0nJ3EiCt2bw was read (a list of ten GitHub repositories); its UI UX Pro Max, Ponytail and Trail of Bits links led to the rows below.

### Applied

| Resource (commit read) | What was used | Influenced |
|---|---|---|
| Taste Skill, https://github.com/leonxlnx/taste-skill (`952435f`, MIT) | "One system" of buttons, radius and links; real photographs; its ban on invented figures; copy tells (slop words, stock lines, invented specifics) | Pill buttons and 2px fields reused from Services/Destinations; photo in the summary is of a chosen place; no vehicle capacities, rates or packages; plain copy |
| Emil Kowalski skills, https://github.com/emilkowalski/skills (`f2a50de`, MIT): `emil-design-eng`, `mobile-native`, `review-animations`, `animation-performance`, `break-ui` | Strong ease-out under 300ms (drawer excepted); transform/opacity only; `@starting-style`; hover gated to fine pointers; reduced motion; 16px fields; tap highlight, `touch-action`, `user-select` on controls only; `svh`, safe areas, contained overscroll; worst-case content | `planner.css` (rows, sheet, press states, month grid, media queries); `PlaceSheet.tsx`; stress run below |
| UI UX Pro Max, https://github.com/nextlevelbuilder/ui-ux-pro-max-skill (`9ef93c0`, MIT): `data/ux-guidelines.csv` rows 54, 56, 61, 63, 80, 100, 103, 109 | Visible labels; validate on blur; confirm submit status; right mobile keyboard; recovery path; focus not obscured; buttons instead of dragging; focusable error summary | Field markup in `TripPlanner.tsx`; error summary and result states in `JourneyLedger.tsx`; move earlier/later buttons in `RouteStops.tsx` |
| Ponytail, https://github.com/DietrichGebert/ponytail (`ebd8654`, MIT) | Prefer the platform and existing code over new dependencies | Native radios, `select`, `datalist`, date inputs, `details`, `dialog` (via the existing `useDialog`); no new packages |

### Live references

Viewed in a headless browser; no code, copy or imagery taken. The two travel sites were studied during refinement of the first build, as a comparison.

| Reference | Observed | Decision |
|---|---|---|
| https://singita.com/plan-your-trip/ (desktop and 390px; first step only) | Full-width selectable rows with a radio mark, grouped under plain headings; five-step wizard with a fixed "next" bar | Kept radio rows for vehicle preference. Rejected the wizard: this enquiry is short, and one page keeps every choice editable and the summary honest. A fixed bar would also stack on the site's existing Call/SMS bar |
| https://thesujanlife.com/ (desktop) | Full-bleed real photography with very little chrome; one quiet "plan" action | One photograph, tied to the actual first stop, rather than a decorative gallery |
| https://curated.design/inspiration/ (390px), https://godly.design/ (desktop) | General scan of current editorial layouts | No decision rests on either; the section header follows the existing Services header |

### Considered and rejected

| Technique or tool | Why not |
|---|---|
| React Bits (https://reactbits.dev/, MIT + Commons Clause; licence read only) | Its effects add motion and weight a form does not need |
| GSAP skills (https://github.com/greensock/gsap-skills, MIT; listed only) | CSS transitions cover every state change; no new dependency |
| Scroll Craft (https://github.com/nateherkai/scroll-craft, MIT; listed only) | Scroll choreography gets in the way of filling in a form |
| Trail of Bits skills (https://github.com/trailofbits/skills, CC BY-SA 4.0; plugin list only) | Not applied; no security audit is claimed |
| Taste Skill "no caption under any image" and "one section per screen" | The CC BY-SA summary photo keeps its credit beside it, matching the Destinations explorer, and the footer is outside this scope; a form cannot be capped to one screen |
| Drag-to-reorder stops | Needs a single-pointer alternative anyway; two buttons are enough for a handful of stops |
| Custom date picker | Native pickers are better on iPhone; a written date ("12 Mar 2027") sits under each field to remove day/month ambiguity |
| New fixed summary bar on phones | The site already has a fixed Call/SMS bar |

## Before and after

| Before | After (empty) |
|---|---|
| ![Before, desktop](screenshots/before-desktop.jpg) | ![After, desktop, empty](screenshots/after-desktop-empty.jpg) |
| ![Before, iPhone](screenshots/before-iphone.jpg) | ![After, iPhone, empty](screenshots/after-iphone-empty.jpg) |
| ![Before, iPhone picker](screenshots/before-iphone-picker.jpg) | ![After, iPhone picker](screenshots/after-iphone-picker.jpg) |

| Filled, desktop | Filled, tablet (834px) | Filled, iPhone |
|---|---|---|
| ![](screenshots/after-desktop.jpg) | ![](screenshots/after-tablet.jpg) | ![](screenshots/after-iphone.jpg) |

| Demo status, desktop | Error summary, iPhone |
|---|---|
| ![](screenshots/after-desktop-demo-status.jpg) | ![](screenshots/after-iphone-errors.jpg) |

Full-section captures hide the fixed header and bottom bar. iPhone images are Playwright WebKit with the iPhone 14 profile, not a physical device.

## Found by looking, then fixed

- "SMSthis summary" and "Call+91…": flex buttons swallowed the space.
- Synthetic bold and letter-spacing in WebKit: the text face ships only 400 and 500.
- The summary hid most of its facts on a 900px-tall screen: tighter route, two-column facts, compact footer.
- The picker grouped one-place regions under their own headings, leaving mostly empty rows: now one grid with the region under each name.
- On short laptop screens the summary scrolled away: it now stays from 560px height, dropping the photo below 640px.

## Faults in the previous planner, fixed

- A configured but failing Telegram channel told the customer "Demo mode".
- No timeout on either side of the send.
- The honeypot was labelled "Company", which browser autofill can fill, silently discarding a real enquiry. The field is renamed, and a honeypot reply now reads as unconfirmed instead of success.

## Verification

| Check | Result |
|---|---|
| `npm run lint`, `tsc --noEmit`, `npm run build` | Pass |
| `npm test` (existing suites plus `test-planner-logic`, `test-planner-ui`) | Pass |
| Delivery states | Sent, channel failure, 500, 429, 400 field errors, dropped connection, unrecognised reply and offline simulated in the browser; demo and honeypot against the real unconfigured server. **No real Telegram delivery was attempted** |
| axe-core 4.14.1, WCAG 2.2 AA and best practice, `#plan` at 390px and 1440px in 7 states | 0 violations. Left for manual review by axe: contrast on selects and milestone numerals (forest or charcoal on near-white), and the − / + button names ("Fewer people", "More people") |
| Keyboard, Tab through the planner at 390×844, 1440×900, 1280×640 | 29 stops each; none fully hidden behind fixed chrome |
| Worst-case content at 320, 390, 844×390, 1024×640, 1440×600: all 12 places and 3 forty-character custom ones, Gurmukhi, Arabic-script and emoji names, 40 travellers, 500-character note | No horizontal overflow; no control under 24px |
| Screen reader, physical iPhone or Android | **Not tested** |

## Performance

Lighthouse 12.8.2, mobile, system Chrome, local `next start`, three runs per cell. "Before" is an untouched export of `v4-premium` built and measured on the same machine.

| | Before | After |
|---|---|---|
| LCP, applied (DevTools) throttling | 1.59 / 1.63 / 1.61 s | 1.61 / 1.58 / 1.60 s |
| LCP, simulated throttling | 3.08 / 3.08 / 3.08 s | 3.37 / 3.22 / 3.38 s |
| Performance score, applied / simulated | 100 / 94 | 100 / 92–93 |
| Accessibility score | 100 | 100 |
| CLS | 0 | 0 |
| Transfer | 367 KiB | 382 KiB |

Observed LCP is inside the 2.5s limit. **The simulated figure was already over 2.5s before this work and is now about 0.15–0.3s worse.** The extra 15 KiB is roughly 10 KiB of document (planner markup, and CSS that `experimental.inlineCss` writes twice) and 5 KiB of script. Splitting below-the-fold CSS out of the inlined payload is a site-wide setting and was left to whoever owns performance configuration.

## Interface changes for other branches

Preserved: `#plan`, `data-planner`, `#plan-heading` (focusable), `PlannerProvider`, `usePlanner`, every existing store writer and its arguments, storage key `stt-planner-v4`, schema version 1.

| Change | Who should care |
|---|---|
| `PlannerState` adds `journey`, `dateMode`, `duration`, `stopOrder` | Anything building a full state object |
| Default `month` is `""`, not `"December"` | Anything assuming a month is always set |
| `people` is clamped to 40, was 99; a cleared `pickup` stays empty | Writers of those fields |
| New exports: `orderedStops`, `moveStop`, `clearTrip`, `readPlanner` | Reordering applies to the planner list; the Destinations tray keeps its own order |
| API payload adds optional `journeyType`, `duration`; bodies over 16,000 characters get 413 | API changes |
| A channel failure now answers `mode: "live"` | Any other client of `/api/inquiry` |
| Indian numbers with a leading 0 are accepted | Validation |
| `package.json` adds two test scripts to `test`; `README.md` edited | Likely merge points with the production branch |

Not edited: hero, brand introduction, services, destination explorer, route explorer, sticky bar, `globals.css`.

## Remaining limitations

- Live delivery is untested: no Telegram credentials were set, by design.
- The `sms:…?body=` link comes from the shared `business.ts` and has not been tried on a physical phone.
- Only Indian mobile numbers are accepted; visitors from abroad need Call or SMS.
- Three typed places at most (existing limit), plus any of the 12 listed.
- Choices last for the browser tab (`sessionStorage`).
- The rate limit is in memory and keyed on `x-forwarded-for`.
- The site's fixed phone bar still offers a generic SMS; only the planner's SMS carries the trip.
- Native date fields follow the device's locale format.
- `npm run screenshots` still writes to `/opt/cursor/artifacts`; planner captures here were made separately.
