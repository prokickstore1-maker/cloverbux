import { NextRequest, NextResponse } from "next/server";
import { randomBytes } from "crypto";
import { supabaseAdmin } from "@/lib/supabase";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/db";
import { orders } from "@/db/schema";
import { and, eq, inArray } from "drizzle-orm";
import { getConfigValue } from "@/services/config";
import { formatRupiah, escapeTelegramHtml } from "@/lib/utils";
import {
  MIN_PROOF_BYTES,
  MIN_PROOF_DIMENSION,
  MAX_PROOF_ASPECT_RATIO,
  getImageDimensions,
  hashBufferSha256,
  getClientIp,
  checkIpRateLimit,
  recordIpRateLimit,
} from "@/lib/anti-spam";

const EXT_BY_TYPE: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};
const MAX_FILE_SIZE = 4 * 1024 * 1024; // 4MB aman untuk Vercel Serverless payload limit (4.5MB)
const ASSETS_BUCKET = "assets";

function looksLikeImage(buf: Buffer, type: string): boolean {
  if (type === "image/jpeg") return buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff;
  if (type === "image/png") return buf.subarray(0, 8).equals(Buffer.from("89504e470d0a1a0a", "hex"));
  if (type === "image/webp")
    return buf.subarray(0, 4).toString("ascii") === "RIFF" && buf.subarray(8, 12).toString("ascii") === "WEBP";
  return false;
}

async function sendProofToTelegram(file: File, order: typeof orders.$inferSelect): Promise<boolean> {
  const botToken = (await getConfigValue<string>("telegram_bot_token", "")) || process.env.TELEGRAM_BOT_TOKEN;
  const chatId = (await getConfigValue<string>("telegram_admin_chat_id", "")) || process.env.TELEGRAM_ADMIN_CHAT_ID;
  if (!botToken || !chatId) return false;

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

  const caption = [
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

  const form = new FormData();
  form.append("chat_id", chatId);
  form.append("photo", file, `proof.${EXT_BY_TYPE[file.type]}`);
  form.append("caption", caption);
  form.append("parse_mode", "HTML");
  form.append("has_spoiler", "true");
  if (waLink) {
    form.append(
      "reply_markup",
      JSON.stringify({
        inline_keyboard: [[{ text: "Proses Pesanan", url: waLink }]],
      })
    );
  }
  try {
    const res = await fetch(`https://api.telegram.org/bot${botToken}/sendPhoto`, {
      method: "POST",
      body: form,
      signal: AbortSignal.timeout(15_000),
    });
    return res.ok;
  } catch (error) {
    console.error("Telegram proof delivery failed:", error);
    return false;
  }
}

export async function POST(req: NextRequest) {
  let formData: FormData;
  try {
    formData = await req.formData();
  } catch {
    return NextResponse.json({ error: "Permintaan tidak valid" }, { status: 400 });
  }

  try {
    const file = formData.get("file");
    if (!(file instanceof File)) {
      return NextResponse.json({ error: "File tidak ditemukan" }, { status: 400 });
    }

    const wantsAssets = formData.get("bucket") === ASSETS_BUCKET;
    let order: typeof orders.$inferSelect | null = null;

    if (wantsAssets) {
      if (!(await requireAdmin())) return NextResponse.json({ error: "Tidak berwenang" }, { status: 401 });
    } else {
      const orderId = String(formData.get("orderId") ?? "");
      const proofToken = String(formData.get("proofToken") ?? "");
      if (!orderId || proofToken.length !== 64) {
        return NextResponse.json({ error: "Token bukti tidak valid" }, { status: 401 });
      }
      order = (await db.query.orders.findFirst({ where: eq(orders.orderId, orderId) })) ?? null;
      if (!order || !order.proofToken || order.proofToken !== proofToken) {
        return NextResponse.json({ error: "Token bukti salah" }, { status: 401 });
      }
      if (order.status === "waiting_verify") {
        return NextResponse.json(
          { error: "Bukti transfer untuk pesanan ini sudah terkirim dan sedang diverifikasi." },
          { status: 409 }
        );
      }
      if (!["pending_payment", "rejected"].includes(order.status)) {
        return NextResponse.json({ error: "Pesanan tidak menerima bukti lagi" }, { status: 403 });
      }
    }

    const ext = EXT_BY_TYPE[file.type];
    if (!ext) return NextResponse.json({ error: "Format file tidak valid. Hanya JPG, PNG, dan WEBP." }, { status: 400 });
    if (!wantsAssets && file.size < MIN_PROOF_BYTES) {
      return NextResponse.json(
        { error: "Ukuran gambar terlalu kecil. Unggah screenshot bukti transfer asli yang jelas." },
        { status: 400 }
      );
    }
    if (file.size > MAX_FILE_SIZE) return NextResponse.json({ error: "Ukuran file maksimal 4MB." }, { status: 400 });

    const buffer = Buffer.from(await file.arrayBuffer());
    if (!looksLikeImage(buffer, file.type)) return NextResponse.json({ error: "Isi file bukan gambar yang valid." }, { status: 400 });

    if (!wantsAssets && order) {
      const dims = getImageDimensions(buffer, file.type);
      if (dims) {
        const aspect = Math.max(dims.width, dims.height) / Math.min(dims.width, dims.height);
        if (dims.width < MIN_PROOF_DIMENSION || dims.height < MIN_PROOF_DIMENSION || aspect > MAX_PROOF_ASPECT_RATIO) {
          return NextResponse.json(
            { error: "Dimensi gambar tidak valid untuk bukti transfer. Unggah screenshot struk transfer asli." },
            { status: 400 }
          );
        }
      }

      const ip = getClientIp(req.headers);
      const rl = await checkIpRateLimit("upload", ip, 2, 15 * 60 * 1000);
      if (!rl.allowed) {
        return NextResponse.json(
          { error: "Terlalu banyak percobaan unggah bukti. Silakan coba lagi dalam beberapa menit." },
          { status: 429 }
        );
      }

      const proofRecord = `telegram:${hashBufferSha256(buffer)}`;
      const duplicate = await db.query.orders.findFirst({
        where: eq(orders.paymentProof, proofRecord),
        columns: { id: true },
      });
      if (duplicate) {
        return NextResponse.json(
          { error: "Gambar bukti transfer ini sudah pernah dikirim sebelumnya. Unggah bukti transfer baru yang asli." },
          { status: 409 }
        );
      }

      const previousStatus = order.status;
      const previousProof = order.paymentProof;
      const locked = await db
        .update(orders)
        .set({
          paymentProof: proofRecord,
          status: "waiting_verify",
          updatedAt: new Date().toISOString(),
        })
        .where(
          and(
            eq(orders.orderId, order.orderId),
            eq(orders.proofToken, String(formData.get("proofToken") ?? "")),
            inArray(orders.status, ["pending_payment", "rejected"])
          )
        )
        .returning({ id: orders.id });

      if (locked.length === 0) {
        return NextResponse.json(
          { error: "Bukti transfer untuk pesanan ini sudah terkirim dan sedang diverifikasi." },
          { status: 409 }
        );
      }

      const delivered = await sendProofToTelegram(file, order);
      if (!delivered) {
        await db
          .update(orders)
          .set({
            paymentProof: previousProof,
            status: previousStatus,
            updatedAt: new Date().toISOString(),
          })
          .where(eq(orders.orderId, order.orderId));
        return NextResponse.json({ error: "Bukti belum terkirim ke Telegram. Coba lagi." }, { status: 502 });
      }

      await recordIpRateLimit("upload", ip, 15 * 60 * 1000);
      return NextResponse.json({ url: proofRecord, success: true });
    }

    const filename = `asset_${Date.now()}_${randomBytes(8).toString("hex")}.${ext}`;
    const { error } = await supabaseAdmin().storage.from(ASSETS_BUCKET).upload(filename, buffer, { contentType: file.type });
    if (error) {
      if (!error.message.toLowerCase().includes("not found")) {
        console.error("Supabase asset upload error:", error.message);
        return NextResponse.json({ error: "Gagal mengunggah gambar" }, { status: 500 });
      }
      const { error: createError } = await supabaseAdmin().storage.createBucket(ASSETS_BUCKET, { public: true });
      if (createError && !createError.message.toLowerCase().includes("already exists")) {
        return NextResponse.json({ error: "Gagal menyiapkan penyimpanan gambar" }, { status: 500 });
      }
      const retry = await supabaseAdmin().storage.from(ASSETS_BUCKET).upload(filename, buffer, { contentType: file.type });
      if (retry.error) return NextResponse.json({ error: "Gagal mengunggah gambar" }, { status: 500 });
    }

    const url = `${process.env.SUPABASE_URL}/storage/v1/object/public/${ASSETS_BUCKET}/${filename}`;
    return NextResponse.json({ url, success: true });
  } catch (error) {
    console.error("Upload error:", error);
    return NextResponse.json({ error: "Gagal mengunggah gambar" }, { status: 500 });
  }
}
