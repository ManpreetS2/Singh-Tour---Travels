/**
 * Central contact & capacity configuration.
 *
 * WhatsApp (owner-confirmed 3 Dec 2026):
 *   Display: +91 98187 49172
 *   E164 digits for wa.me: 919818749172
 * Override with NEXT_PUBLIC_WHATSAPP_E164 / set NEXT_PUBLIC_WHATSAPP_ENABLED=false
 * to disable without editing components.
 *
 * Telegram (server-only): requires TELEGRAM_ENABLED=true AND bot token + chat id.
 */

function digitsOnly(value: string): string {
  return value.replace(/\D/g, "");
}

/** Owner-confirmed passenger maximum for the Suzuki Ertiga enquiry form. */
export const MAX_TRAVELLERS = 6;

const DEFAULT_WHATSAPP_E164 = "919818749172";

export const config = {
  /**
   * Enabled by default after owner confirmation.
   * Set NEXT_PUBLIC_WHATSAPP_ENABLED=false to turn links off.
   */
  whatsappEnabled: process.env.NEXT_PUBLIC_WHATSAPP_ENABLED !== "false",
  /**
   * Digits only (country code, no +). Change here or via env — components
   * read only through business.whatsappUrl / config.whatsappE164.
   */
  whatsappE164: digitsOnly(
    process.env.NEXT_PUBLIC_WHATSAPP_E164 || DEFAULT_WHATSAPP_E164,
  ),
  whatsappDisplay: "+91 98187 49172",
  maxTravellers: MAX_TRAVELLERS,
} as const;

/** Server-side: is Telegram delivery explicitly enabled and credentialed? */
export function isTelegramDeliveryEnabled(): boolean {
  if (process.env.VERCEL_ENV && process.env.VERCEL_ENV !== "production") {
    return false;
  }
  const flagged = process.env.TELEGRAM_ENABLED === "true";
  const token = process.env.TELEGRAM_BOT_TOKEN?.trim();
  const chatId = process.env.TELEGRAM_CHAT_ID?.trim();
  return Boolean(flagged && token && chatId);
}
