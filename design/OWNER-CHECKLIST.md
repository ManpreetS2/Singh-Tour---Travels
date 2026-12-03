# Owner confirmation checklist

For Singh Tour & Travels. Everything marked **Confirm** is shown on the site today but cannot be proven from the code. Nothing here has been invented: "Source now" says where each value currently comes from. Tick, correct or replace each line, then hand the answers to whoever maintains the site.

The site is a **concept demo**. It must not be promoted publicly until every line below is closed and the "Demo" wording listed at the end is removed.

| # | Topic | Shown on the site now | Source now | Owner to confirm / supply | Where it changes |
|---|---|---|---|---|---|
| 1 | **Business name and registered details** | "Singh Tour & Travels"; Hindi "सिंह टूर & ट्रेवल्स" | Google listing / brief | Registered legal name (proprietor / firm / company), GSTIN or registration number if you want it shown, and the Hindi spelling you use ("ट्रेवल्स" or "ट्रैवल्स"; with "&" or "एंड") | `src/lib/business.ts` (`name`, `nameHindi`); logo files in `design/logo*`; footer line in `Footer.tsx` |
| 2 | **Address and Plus Code** | 1457, TC Camp Tilaknagar, Raghubir Nagar, Tagore Garden Extension, Delhi 110027, India · Plus Code J4W4+P4 | Google listing | Is this the office customers can visit? Is the Plus Code still right? | `business.ts` (`address`, `plusCode`, `googleMapsDirections`) |
| 3 | **Phone and WhatsApp** | Call and SMS: +91 98187 49172. WhatsApp button is **off** (omitted from the page) | Google listing | Is this the number to call and to receive texts? Is it also your WhatsApp number? If yes, say so and WhatsApp is switched on | `business.ts` (`phoneDisplay`, `phoneTel`); env `NEXT_PUBLIC_WHATSAPP_ENABLED=true` and `NEXT_PUBLIC_WHATSAPP_E164` |
| 4 | **Opening hours** | "Open 24 hours" (Hero, Contact, Footer) | Google listing | Truly every day, every hour, including calls answered at night? | `business.ts` (`hours`) and the literal "available 24 hours" in the Hero tagline (`Hero.tsx`) |
| 5 | **Confirmed services** | "A private car with a driver for trips from Delhi". Planner also offers journey kinds: Outstation, Local / city, Airport transfer, Pilgrimage, Other | Brief; planner options are design copy | Which of these do you actually offer? Delete the rest. Do you take one-way and return trips? Do you do trips that start outside Delhi? | `src/components/planner/`, `Services.tsx` |
| 6 | **Fleet and passenger capacity** | Planner lets visitors choose "Sedan, SUV, Tempo traveller" and 1 to N travellers; copy says "We confirm the vehicle with your quote" | Design copy, **not verified** | Which vehicles you run, how many people each carries, the maximum party size, luggage limits | `src/lib/planner-store.tsx` (`MAX_TRAVELLERS`, vehicle options), planner UI |
| 7 | **Review figures** | 4.6 stars, 30 reviews (Hero). Review themes: comfortable journey, punctuality, clean car, stress-free trip. Three quoted reviews (Ravinder Singh, Megha Nanda, Gagan Grover) | Google listing as supplied | Current star rating and count on the day of launch; confirm the three guests' words may be quoted; the Reviews section links to the live Google listing, so the numbers must match it | `business.ts` (`rating`, `reviewCount`, `reviewThemes`); `about.ts` (quotes) |
| 8 | **Business photographs** | None. All photographs are free-licence stand-ins of places people travel to, **not** your cars, drivers or premises | `CREDITS.md` | Photos of your own cars, drivers (with their consent) and office. When supplied they replace stand-ins one by one, and the footer credit becomes "Photo: Singh Tour & Travels" | `public/`, `src/lib/credits.ts`, [`MAINTENANCE.md`](MAINTENANCE.md) |
| 9 | **Inquiry recipients and delivery** | The planner's Send button shows "Demo mode: not sent to the business" until delivery is configured. Call and SMS always work | Code (`/api/inquiry`) | Who receives enquiries (Telegram chat, WhatsApp, email), who answers them, how fast you reply, and whether the promise "we will call you back" is true | `.env` (`TELEGRAM_ENABLED`, `TELEGRAM_BOT_TOKEN`, `TELEGRAM_CHAT_ID`); `src/app/api/inquiry/route.ts` |
| 10 | **Privacy policy** | Footer "Privacy at a glance" only states what the code does (no cookies / analytics; planner keeps choices and any typed name, phone or email in browser session storage; nothing sent until Send; Google links are Google's). **This is not a policy** | Code | A real policy text: who is responsible for the data (name, address, contact), what you do with enquiry details, how long you keep them and where, who they are shared with, how to ask for deletion, a privacy contact, and your analytics position if you add any. Add a page and link it | `Footer.tsx` (`#privacy` block); new page |
| 11 | **Copyright ownership** | "© 2026 Singh Tour & Travels. Photographs remain the property of their authors under the licences above." | Design copy | Who owns the site text and design (the firm, the proprietor, the designer?) and the terms of use if any | `Footer.tsx` base line |
| 12 | **Photo licences** | 15 stand-in photographs credited in the footer, each linked to its source | `src/lib/credits.ts`, `CREDITS.md` | Nothing required while stand-ins stay. Keep the credits visible until every one is replaced | n/a |
| 13 | **Demo wording to remove at launch** | Hero "Concept demo" chip; planner "Demo mode" messages; Footer "Concept demo" line; `noindex` robots setting | Code | Tell the maintainer when you approve launch; all four go together | `Hero.tsx`, `planner/JourneyLedger.tsx`, `Footer.tsx`, `SITE_INDEXABLE` env |

## Facts the site already states that are verified from your Google listing

Name, category (travel agency), address, Plus Code, phone, "Open 24 hours", 4.6 stars from 30 reviews, the four review themes and three quoted reviews. Re-check them on launch day; they can change.

## Not on the site, and deliberately not invented

Prices, fares or "from" rates; fleet list; years in business; number of trips or customers; awards, licences or certifications; insurance or safety guarantees; social media accounts; an email address; a registered company number. If any should appear, supply it and the maintainer will add it with its source.

## Release verification requiring the owner

- Confirm the traveller cap, Indian mobile number requirement, typed-stop
  limit, vehicle options and callback wording shown by the planner.
- Supply and approve the privacy policy in item 10 before public launch.
  Confirm host support for a trusted client IP and cross-instance abuse
  protection before enabling online delivery.
- After approving the private Telegram recipient and retention, authorize
  one synthetic end-to-end receipt check. Mocked tests cover confirmation,
  rejection, timeout and demo mode.
- Test on a physical iPhone and Android with the keyboard open, safe-area
  controls visible and an SMS handoff. Verify the journey with VoiceOver
  and TalkBack, including planner errors and status announcements.
