/**
 * Feature flags / delivery channels.
 *
 * Every outbound channel is gated by an explicit env flag PLUS its credentials.
 * WhatsApp stays OFF until the owner confirms the number — never CSS-hide a
 * dead wa.me link; omit the control entirely.
 *
 * Telegram (server-only): requires TELEGRAM_ENABLED=true AND bot token + chat id.
 * Without that triad the API returns demo / not_configured — never "sent".
 */
export const config = {
  whatsappEnabled: process.env.NEXT_PUBLIC_WHATSAPP_ENABLED === "true",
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
