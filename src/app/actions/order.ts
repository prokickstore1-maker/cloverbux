"use server";

import { db } from "@/db";
import { orders } from "@/db/schema";
import { generateOrderId, generateOrderCode, generateUniqueCode, randomToken } from "@/services/order";
import { getConfigValue, PricingItem } from "@/services/config";
import { DEFAULT_PRICING } from "@/services/defaults";
import { headers } from "next/headers";
import { and, eq, gte, inArray, or, sql } from "drizzle-orm";
import { randomUUID } from "crypto";

import { getGameConfig } from "@/lib/games";
import { getDefaultPackagesForGame, UniversalGamePackage } from "@/services/defaults";
import {
  isValidIndonesianWhatsApp,
  getPhoneVariants,
  getClientIp,
  checkIpRateLimit,
  recordIpRateLimit,
} from "@/lib/anti-spam";

export async function createOrderAction(formData: {
  game?: string;
  itemName?: string;
  packageId?: string;
  robuxAmount?: number;
  price?: number;
  name: string;
  robloxUsername?: string;
  gameUserId?: string;
  gameZoneId?: string;
  whatsapp: string;
}) {
  try {
    const game = (formData.game || "roblox").toLowerCase();
    const gameConfig = getGameConfig(game);

    let price = 0;
    let itemName = formData.itemName || "";
    let robuxAmount = 0;

    if (game === "roblox") {
      const amount = formData.robuxAmount;
      if (typeof amount !== "number" || !Number.isFinite(amount)) {
        return { success: false as const, error: "Nominal Robux tidak valid." };
      }
      const pricing = await getConfigValue<PricingItem[]>("pricing", DEFAULT_PRICING);
      const match = pricing.find((p) => p.robux === amount);
      if (!match) {
        return { success: false as const, error: "Nominal paket tidak tersedia." };
      }
      price = match.price;
      robuxAmount = match.robux;
      itemName = `${match.robux.toLocaleString("id-ID")} Robux`;
    } else {
      if (!gameConfig) {
        return { success: false as const, error: "Game tidak dikenali." };
      }
      const defaultPackages = getDefaultPackagesForGame(game);
      const packages = await getConfigValue<UniversalGamePackage[]>(gameConfig.configKey, defaultPackages);

      // Cari paket berdasarkan packageId atau itemName atau amount
      const match = packages.find(
        (p) =>
          (formData.packageId && p.id === formData.packageId) ||
          (formData.itemName && p.name.toLowerCase() === formData.itemName.toLowerCase()) ||
          (formData.robuxAmount && p.amount === formData.robuxAmount)
      );

      if (!match) {
        return { success: false as const, error: "Paket item tidak ditemukan atau tidak aktif." };
      }

      price = match.price;
      itemName = match.name;
      robuxAmount = match.amount || 0;
    }

    const name = (formData.name ?? "").trim().slice(0, 80);
    const gameUserId = (formData.gameUserId || formData.robloxUsername || "").trim().slice(0, 60);
    const gameZoneId = (formData.gameZoneId ?? "").trim().slice(0, 20);
    const robloxUsername = game === "roblox" ? gameUserId : "";
    const whatsapp = (formData.whatsapp ?? "").trim().replace(/[^\d+]/g, "").slice(0, 20);

    if (!name || !gameUserId || !whatsapp) {
      return { success: false as const, error: "Data pemesan dan ID akun wajib diisi." };
    }

    if (game === "mlbb" && !gameZoneId) {
      return { success: false as const, error: "Zone ID / Server MLBB wajib diisi." };
    }

    if (!isValidIndonesianWhatsApp(whatsapp)) {
      return {
        success: false as const,
        error: "Nomor WhatsApp tidak valid. Masukkan nomor aktif Indonesia (contoh: 0812xxxxxxxx).",
      };
    }

    const headerStore = await headers();
    const clientIp = getClientIp(headerStore);
    const ipLimit = await checkIpRateLimit("order", clientIp, 3, 15 * 60 * 1000);
    if (!ipLimit.allowed) {
      return {
        success: false as const,
        error: "Terlalu banyak pesanan dari perangkat ini dalam waktu singkat. Coba lagi dalam beberapa menit.",
      };
    }

    const nowMs = Date.now();
    const fifteenMinsAgoIso = new Date(nowMs - 15 * 60 * 1000).toISOString();
    const thirtyMinsAgoIso = new Date(nowMs - 30 * 60 * 1000).toISOString();
    const phoneVariants = getPhoneVariants(whatsapp);
    const accountLower = gameUserId.toLowerCase();

    const accountOrPhoneFilter =
      phoneVariants.length > 0
        ? or(
            inArray(orders.whatsapp, phoneVariants),
            sql`lower(${orders.gameUserId}) = ${accountLower}`
          )
        : sql`lower(${orders.gameUserId}) = ${accountLower}`;

    const recentOrders = await db
      .select({ id: orders.id })
      .from(orders)
      .where(and(accountOrPhoneFilter, gte(orders.createdAt, fifteenMinsAgoIso)))
      .limit(3);

    if (recentOrders.length >= 2) {
      return {
        success: false as const,
        error: "Anda sudah membuat beberapa pesanan dalam 15 menit terakhir. Selesaikan pesanan sebelumnya atau tunggu sebentar.",
      };
    }

    const pendingVerifyOrders = await db
      .select({ id: orders.id })
      .from(orders)
      .where(
        and(
          accountOrPhoneFilter,
          eq(orders.status, "waiting_verify"),
          gte(orders.createdAt, thirtyMinsAgoIso)
        )
      )
      .limit(2);

    if (pendingVerifyOrders.length >= 2) {
      return {
        success: false as const,
        error: "Anda sudah memiliki pesanan yang sedang menunggu verifikasi admin. Mohon tunggu hingga diproses.",
      };
    }

    const uniqueCode = generateUniqueCode();
    const totalPrice = price + uniqueCode;
    const prefix = gameConfig?.orderPrefix || "RBX";
    const orderId = generateOrderId(prefix);
    const code = generateOrderCode(8);
    const id = randomUUID();
    const proofToken = randomToken();

    const newOrder = {
      id,
      orderId,
      code,
      game,
      itemName,
      gameUserId,
      gameZoneId,
      robuxAmount,
      price,
      uniqueCode,
      totalPrice,
      name,
      robloxUsername: robloxUsername || gameUserId,
      whatsapp,
      proofToken,
      status: "pending_payment" as const,
    };

    await db.insert(orders).values(newOrder);
    await recordIpRateLimit("order", clientIp, 15 * 60 * 1000);

    // Token tidak boleh ikut ke klien — cukup di session wizard
    const { proofToken: _hidden, ...order } = newOrder;
    return { success: true as const, order, proofToken };
  } catch (error) {
    console.error("createOrderAction error:", error);
    return { success: false as const, error: `Gagal membuat pesanan: ${(error as Error).message}` };
  }
}

export async function submitPaymentProofAction(orderId: string, proofToken: string) {
  if (typeof orderId !== "string" || typeof proofToken !== "string") {
    return { success: false, error: "Permintaan tidak valid" };
  }
  if (proofToken.length !== 64) {
    return { success: false, error: "Token bukti tidak valid" };
  }

  const order = await db.query.orders.findFirst({
    where: eq(orders.orderId, orderId),
  });

  if (!order) {
    return { success: false, error: "Pesanan tidak ditemukan" };
  }
  // Token bukti hanya diketahui browser yang membuat order ini.
  if (!order.proofToken || order.proofToken !== proofToken) {
    return { success: false, error: "Token bukti salah" };
  }
  if (order.status === "waiting_verify" && order.paymentProof?.startsWith("telegram:")) {
    return { success: true };
  }

  return { success: false, error: "Silakan unggah bukti transfer yang valid terlebih dahulu." };
}
