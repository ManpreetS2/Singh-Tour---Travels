/**
 * Feature flags / delivery channels.
 *
 * WhatsApp stays OFF until the owner confirms the number is WhatsApp-enabled.
 * Set NEXT_PUBLIC_WHATSAPP_ENABLED=true and NEXT_PUBLIC_WHATSAPP_E164 (digits only,
 * country code, no +) after confirmation. Never CSS-hide a dead wa.me link —
 * omit the control entirely when disabled.
 *
 * Telegram (server-only): requires TELEGRAM_ENABLED=true AND bot token + chat id.
 */
export const config = {
  whatsappEnabled: process.env.NEXT_PUBLIC_WHATSAPP_ENABLED === "true",
  /** Provisional default = public phone digits. OWNER MUST CONFIRM WhatsApp. */
  whatsappE164: process.env.NEXT_PUBLIC_WHATSAPP_E164 || "919818749172",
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
