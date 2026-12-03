# Singh Tour & Travels — Courtyard (V4 Premium)

Marketing site for **Singh Tour & Travels** (Tagore Garden Extension, Delhi). Ivory / forest / charcoal / gold; Anybody + Bricolage Text; Commons photography; trip planner with `POST /api/inquiry`; Destinations (S4 C3 light table); illustrative “Roads north from Delhi” map.

Branch: **`v4-premium`**. V3 is frozen — do not push there.

## Run locally

```bash
npm ci
npm run dev          # http://127.0.0.1:43123
npm run build        # webpack + PostCSS Tailwind
npm run start
npm run lint
npm run typecheck
npx playwright install chromium
npm test             # against the running demo build
npm run lighthouse   # run with Chrome installed against the running build
npm run analyze      # webpack reports in .next/analyze
npm run screenshots  # writes PNGs under /opt/cursor/artifacts
```

Destination photo derivatives: `node scripts/gen-s4-photos.mjs` (requires originals in `/tmp/s4-orig`).

Use Node 22.13+ (22.x) or Node 24.x. The Verify workflow installs locked dependencies and runs the checks against a local production build with Telegram off. Set `TEST_BASE_URL` to change the test and Lighthouse target. Lighthouse writes mobile and desktop simulated results plus a mobile measurement with throttling applied during navigation to `.next/lighthouse`.

## Indexing and share cards

Demo builds default to `noindex, nofollow`. Set `SITE_URL` to the deployment's HTTPS origin at build time for image share cards. For the approved public deployment, also set `SITE_INDEXABLE=true` to emit its canonical URL and allow indexing. Vercel preview builds retain `noindex` even if that flag is inherited. Keep a host-level noindex override disabled on the approved public deployment when indexing is intended.

## Enquiry API — demo vs live

`POST /api/inquiry` — validation, India phone, honeypot, rate limit.

| Mode | When | Response | UI |
|---|---|---|---|
| **Demo** | `TELEGRAM_ENABLED` unset/false, or missing token/chat id (current default) | `delivered: "fallback"`, `mode: "demo"`, `reason: "not_configured"` | “Demo mode — not sent to the business” + Call / SMS with summary |
| **Live** | `TELEGRAM_ENABLED=true` **and** `TELEGRAM_BOT_TOKEN` + `TELEGRAM_CHAT_ID` | `delivered: "sent"` only after Telegram confirms success | “Sent… we’ll call you back” only with collected phone |
| **Failure** | Channel configured but Telegram errors | `delivered: "fallback"`, `reason: telegram_error\|network` | Honest failure + Call / SMS |

WhatsApp UI is gated by `NEXT_PUBLIC_WHATSAPP_ENABLED=true` (default **off**). Never CSS-hide a dead control.

Keep Telegram disabled on previews. Live enquiries send name, phone, optional email and itinerary details to the configured Telegram chat. Keep that chat private and agree on access and retention before enabling delivery. A request that times out can leave delivery uncertain, so Call / SMS remains available. The API returns status without repeating the submitted details.

## Planner state

`sessionStorage` key `stt-planner-v4`. Destinations writers (`addPlace` / `togglePlace` / custom destinations) share the same merge-only write path as S3 `selectTripType`. Covered by `npm run test:planner-store`, `test:planner-destinations`, and `test:planner`.

## Notes

- Production CSS must use **webpack** (`next build --webpack`).
- S4 images defer until after `window.load` and within 200px of the viewport (no S4 bytes before hero).
- Fonts: Anybody (display) + Bricolage Text (text) + Yatra One (Hindi).
