# V5 owner revision — handoff

**Branch:** `v5-owner-revision`  
**Base:** `v4-integration` @ `99a99cea742c6e7116d2abcaad4fbfc884273027`  
**Owner preview:** https://singh-tour-travels-git-v5-own-f74348-manpreetsm2-1762s-projects.vercel.app  
**Scope note:** Preview only — does not modify V4 integration or V1 production.

## Owner-confirmed contact & capacity (implemented)

| Fact | Value | Source |
| --- | --- | --- |
| WhatsApp | `+91 98187 49172` / E164 `919818749172` | `src/lib/config.ts` |
| WhatsApp default | **Enabled** (`NEXT_PUBLIC_WHATSAPP_ENABLED!=="false"`) | same |
| Max travellers | **6** | `MAX_TRAVELLERS` in `config.ts` → inquiry + planner UI |
| Vehicle | Suzuki Ertiga only | `business.vehicle` |

Change the WhatsApp number later by editing `config.ts` defaults or setting `NEXT_PUBLIC_WHATSAPP_E164` (digits only). Components use `whatsappUrl` / `primaryContactHref` only.

Prefill: planner builds a trip summary (pickup, destinations, dates, travellers, trip type, Ertiga, notes) via `formatTextSummary`. WhatsApp/SMS open a **draft for the customer to review** — opening the link does **not** confirm delivery.

Call remains secondary; no 24-hour phone claims.

## Still open for owner

1. Logo A / B / C (or supply artwork)  
2. Genuine Ertiga photographs  
3. Hindi spelling / published hours  
4. Remove concept-demo disclosures for production  

## Codex

Merge when ready; do not promote this branch to production alone.
