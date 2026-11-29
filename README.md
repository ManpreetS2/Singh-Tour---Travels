# Singh Tour & Travels — Courtyard (V4 Premium)

Contemporary luxury marketing site for **Singh Tour & Travels** (Tagore Garden Extension, Delhi). Ivory / forest / charcoal / restrained gold; Anek (Latin display) + Mukta (Latin + Devanagari); cinematic Commons photography; sentence trip planner with real `POST /api/inquiry`; illustrative “Roads north from Delhi” map.

Branch: **`v4-premium`**. V3 is frozen at tag `v3.0` (`7da58d5`) on `v3-luxury` — do not push there.

## Run locally

```bash
npm install
npm run dev          # http://127.0.0.1:43123
npm run build        # webpack + PostCSS Tailwind
npm run start
npm run lint
npm test             # inquiry unit + API + map coverage + planner persist
npm run screenshots  # writes PNGs under /opt/cursor/artifacts
```

## Enquiry API — demo vs live

`POST /api/inquiry` — validation, India phone, honeypot, rate limit.

| Mode | When | Response | UI |
|---|---|---|---|
| **Demo** | `TELEGRAM_ENABLED` unset/false, or missing token/chat id (current default) | `delivered: "fallback"`, `mode: "demo"`, `reason: "not_configured"` | “Demo mode — not sent to the business” + Call / SMS with summary |
| **Live** | `TELEGRAM_ENABLED=true` **and** `TELEGRAM_BOT_TOKEN` + `TELEGRAM_CHAT_ID` | `delivered: "sent"` only after Telegram 2xx | “Sent… we’ll call you back” only with collected phone |
| **Failure** | Channel configured but Telegram errors | `delivered: "fallback"`, `reason: telegram_error\|network` | Honest failure + Call / SMS |

WhatsApp UI is gated by `NEXT_PUBLIC_WHATSAPP_ENABLED=true` (default **off**). Never CSS-hide a dead control.

Do **not** set paid services or Telegram env vars for the preview — demo mode is intentional.

## Planner state

`PlannerProvider` + `sessionStorage` — gallery “Add to my journey” never remounts the planner. Covered by `npm run test:planner`.

## Notes

- Production CSS must use **webpack** (`next build --webpack`); Turbopack prod previously emitted broken CSS hrefs.
- GSAP loads only on desktop via dynamic import + `matchMedia`.
- Fonts targeted &lt;150 KiB (Anek Latin 400 preloaded; Mukta Latin+Devanagari 400, no preload).
