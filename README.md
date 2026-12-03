# Singh Tour & Travels — Courtyard (V4 Premium)

Marketing site for **Singh Tour & Travels** (Tagore Garden Extension, Delhi). Ivory / forest / charcoal / gold; Anybody + Bricolage Text; Commons photography; trip planner with `POST /api/inquiry`; Destinations (S4 C3 light table); illustrative “Roads north from Delhi” map.

Branch: **`v4-premium`**. V3 is frozen — do not push there.

## Run locally

```bash
npm install
npm run dev          # http://127.0.0.1:43123
npm run build        # webpack + PostCSS Tailwind
npm run start
npm run lint
npm test             # inquiry + map + planner store/persist/logic/UI + destinations store
                     # UI tests need a running server; override with TEST_BASE_URL
npm run screenshots  # writes PNGs under /opt/cursor/artifacts
```

Destination photo derivatives: `node scripts/gen-s4-photos.mjs` (requires originals in `/tmp/s4-orig`).

## Enquiry API — demo vs live

`POST /api/inquiry` — validation, India phone, honeypot, rate limit.

| Mode | When | Response | UI |
|---|---|---|---|
| **Demo** | `TELEGRAM_ENABLED` unset/false, or missing token/chat id (current default) | `delivered: "fallback"`, `mode: "demo"`, `reason: "not_configured"` | “Demo mode — not sent to the business” + Call / SMS with summary |
| **Live** | `TELEGRAM_ENABLED=true` **and** `TELEGRAM_BOT_TOKEN` + `TELEGRAM_CHAT_ID` | `delivered: "sent"` only after Telegram 2xx | “Sent… we’ll call you back” only with collected phone |
| **Failure** | Channel configured but Telegram errors or times out (8 s) | `delivered: "fallback"`, `mode: "live"`, `reason: telegram_error\|network` | “Couldn’t complete online” + Call / SMS; never shown as demo |

The planner decides what to tell the customer in one place, `interpretInquiryResponse` (`src/lib/inquiry.ts`). “Sent” needs `ok`, `mode: "live"` and `delivered: "sent"|"telegram"`. A timeout (15 s), dropped connection or unrecognised reply reads as “couldn’t confirm”. Bodies over 16,000 characters get 413.

WhatsApp UI is gated by `NEXT_PUBLIC_WHATSAPP_ENABLED=true` (default **off**). Never CSS-hide a dead control.

Do **not** set paid services or Telegram env vars for the preview — demo mode is intentional.

## Planner state

The configurator is `src/components/TripPlanner.tsx` with its parts and stylesheet in `src/components/planner/`. Design notes and verification: `docs/planner/DESIGN-RECORD.md`.

`sessionStorage` key `stt-planner-v4` (per tab; schema version 1, fields added additively). Destinations writers (`addPlace` / `togglePlace` / custom destinations) share the same merge-only write path as S3 `selectTripType`. Covered by `npm run test:planner-store`, `test:planner-destinations`, and `test:planner`; the configurator itself by `test:planner-logic` and `test:planner-ui` (delivery outcomes are simulated in the browser, so no Telegram setup is needed).

## Notes

- Production CSS must use **webpack** (`next build --webpack`).
- S4 images defer until after `window.load` and within 200px of the viewport (no S4 bytes before hero).
- Fonts: Anybody (display) + Bricolage Text (text) + Yatra One (Hindi).
