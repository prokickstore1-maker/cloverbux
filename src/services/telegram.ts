import { getConfigValue } from "./config";
import { Order } from "@/db/schema";
import { formatRupiah, escapeTelegramHtml } from "@/lib/utils";

export async function sendTelegramOrderNotification(order: Order): Promise<boolean> {
  const botToken = (await getConfigValue<string>("telegram_bot_token", "")) || process.env.TELEGRAM_BOT_TOKEN;
  const chatId = (await getConfigValue<string>("telegram_admin_chat_id", "")) || process.env.TELEGRAM_ADMIN_CHAT_ID;

  if (!botToken || !chatId) {
    console.warn("Telegram bot token or chat ID is missing. Notification skipped.");
    return false;
  }

  const esc = escapeTelegramHtml;
  const gameName = order.game === "mlbb" ? "Mobile Legends: Bang Bang" :
                   order.game === "pubg" ? "PUBG Mobile" :
                   order.game === "freefire" ? "Free Fire" :
                   order.game === "fcmobile" ? "FC Mobile" : "Roblox";

  const accountPlain = order.gameZoneId
    ? `${order.gameUserId || order.robloxUsername} (Server: ${order.gameZoneId})`
    : (order.gameUserId || order.robloxUsername || "-");

  const itemDetail = order.itemName || (order.robuxAmount ? `${order.robuxAmount.toLocaleString("id-ID")} Robux` : "-");
  const waNumber = order.whatsapp ? order.whatsapp.replace(/[^\d]/g, "").replace(/^0/, "62") : "";
  const waLink = waNumber ? `https://wa.me/${waNumber}` : "";
  const dashIdx = order.orderId.indexOf("-");
  const formattedOrderId =
    dashIdx > 0
      ? `${esc(order.orderId.slice(0, dashIdx + 1))}<tg-spoiler>${esc(order.orderId.slice(dashIdx + 1))}</tg-spoiler>`
      : `<tg-spoiler>${esc(order.orderId)}</tg-spoiler>`;

  const message = [
    "✨ <b>ORDER MASUK — CLOVERBUX</b>",
    "━━━━━━━━━━━━━━━━━━",
    `🎮 <b>Game:</b> <b>${esc(gameName)}</b>`,
    `🎯 <b>Item:</b> <b>${esc(itemDetail)}</b>`,
    `💰 <b>Total:</b> <b>${formatRupiah(order.totalPrice)}</b>`,
    `📊 <b>Status:</b> <b>DONE ✅</b>`,
    "━━━━━━━━━━━━━━━━━━",
    "🔒 <i>Data Pelanggan (tap untuk lihat):</i>",
    `🆔 <b>Order ID:</b> ${formattedOrderId}`,
    `🔑 <b>Kode Cek:</b> <tg-spoiler>${esc(order.code)}</tg-spoiler>`,
    `👤 <b>Akun/ID:</b> <tg-spoiler>${esc(accountPlain)}</tg-spoiler>`,
    `🏷️ <b>Nama:</b> ${esc(order.name)}`,
    `📱 <b>No. WA:</b> <tg-spoiler>${esc(order.whatsapp || "-")}</tg-spoiler>`,
  ].join("\n");

  const payload: Record<string, unknown> = {
    chat_id: chatId,
    text: message,
    parse_mode: "HTML",
  };

  if (waLink) {
    payload.reply_markup = {
      inline_keyboard: [[{ text: "Proses Pesanan", url: waLink }]],
    };
  }

  try {
    const res = await fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    return res.ok;
  } catch (error) {
    console.error("Failed to send telegram notification:", error);
    return false;
  }
}
