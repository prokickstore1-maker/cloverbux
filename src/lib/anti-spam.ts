import { createHash } from "crypto";
import { db } from "@/db";
import { config } from "@/db/schema";
import { eq } from "drizzle-orm";

export const MIN_PROOF_BYTES = 8 * 1024; // 8 KB
export const MAX_PROOF_BYTES = 4 * 1024 * 1024; // 4 MB
export const MIN_PROOF_DIMENSION = 200; // px
export const MAX_PROOF_ASPECT_RATIO = 6;

export function normalizeIndonesianPhone(raw: string): string {
  const digits = raw.replace(/[^\d]/g, "");
  if (!digits) return "";
  if (digits.startsWith("0")) return `62${digits.slice(1)}`;
  if (digits.startsWith("8")) return `62${digits}`;
  return digits;
}

export function getPhoneVariants(raw: string): string[] {
  const trimmed = raw.trim();
  const digits = trimmed.replace(/[^\d]/g, "");
  const normalized = normalizeIndonesianPhone(trimmed);
  const localZero = normalized.startsWith("62") ? `0${normalized.slice(2)}` : "";
  const plus62 = normalized.startsWith("62") ? `+${normalized}` : "";

  return Array.from(new Set([trimmed, digits, normalized, localZero, plus62].filter(Boolean)));
}

export function isValidIndonesianWhatsApp(raw: string): boolean {
  const normalized = normalizeIndonesianPhone(raw);
  if (!/^628\d{8,12}$/.test(normalized)) {
    return false;
  }
  const local = normalized.slice(2); // starts with 8...
  if (/(.)\1{6,}/.test(local)) {
    return false;
  }
  if (/(?:0123456|1234567|2345678|3456789|9876543|8765432|7654321)/.test(local)) {
    return false;
  }
  return true;
}

export function getImageDimensions(
  buf: Buffer,
  mimeType: string
): { width: number; height: number } | null {
  try {
    if (mimeType === "image/png") {
      if (buf.length < 24) return null;
      const width = buf.readUInt32BE(16);
      const height = buf.readUInt32BE(20);
      return width > 0 && height > 0 ? { width, height } : null;
    }

    if (mimeType === "image/jpeg") {
      if (buf.length < 4 || buf[0] !== 0xff || buf[1] !== 0xd8) return null;
      let pos = 2;
      while (pos + 4 <= buf.length) {
        while (pos < buf.length && buf[pos] !== 0xff) pos++;
        while (pos < buf.length && buf[pos] === 0xff) pos++;
        if (pos >= buf.length) break;

        const marker = buf[pos];
        pos++;

        if (marker === 0xd9 || marker === 0xda) break;
        if (marker === 0x00 || marker === 0x01 || (marker >= 0xd0 && marker <= 0xd8)) {
          continue;
        }

        if (pos + 2 > buf.length) break;
        const segmentLength = buf.readUInt16BE(pos);
        if (segmentLength < 2 || pos + segmentLength > buf.length) break;

        const isSof =
          (marker >= 0xc0 && marker <= 0xc3) ||
          (marker >= 0xc5 && marker <= 0xc7) ||
          (marker >= 0xc9 && marker <= 0xcb) ||
          (marker >= 0xcd && marker <= 0xcf);

        if (isSof && pos + 7 <= buf.length) {
          const height = buf.readUInt16BE(pos + 3);
          const width = buf.readUInt16BE(pos + 5);
          return width > 0 && height > 0 ? { width, height } : null;
        }

        pos += segmentLength;
      }
      return null;
    }

    if (mimeType === "image/webp") {
      if (buf.length < 30) return null;
      const chunk = buf.subarray(12, 16).toString("ascii");

      if (chunk === "VP8X") {
        const width = 1 + buf.readUIntLE(24, 3);
        const height = 1 + buf.readUIntLE(27, 3);
        return width > 0 && height > 0 ? { width, height } : null;
      }

      if (chunk === "VP8 ") {
        if (buf[23] !== 0x9d || buf[24] !== 0x01 || buf[25] !== 0x2a) return null;
        const width = buf.readUInt16LE(26) & 0x3fff;
        const height = buf.readUInt16LE(28) & 0x3fff;
        return width > 0 && height > 0 ? { width, height } : null;
      }

      if (chunk === "VP8L") {
        if (buf[20] !== 0x2f) return null;
        const bits = buf.readUInt32LE(21);
        const width = (bits & 0x3fff) + 1;
        const height = ((bits >> 14) & 0x3fff) + 1;
        return width > 0 && height > 0 ? { width, height } : null;
      }

      return null;
    }
  } catch {
    return null;
  }

  return null;
}

export function hashBufferSha256(buf: Buffer): string {
  return createHash("sha256").update(buf).digest("hex");
}

export function hashIpShort(ip: string): string {
  return createHash("sha256").update(ip).digest("hex").slice(0, 16);
}

export function getClientIp(h: { get(name: string): string | null }): string {
  const cfIp = h.get("cf-connecting-ip")?.trim();
  if (cfIp) return cfIp.slice(0, 64);

  const realIp = h.get("x-real-ip")?.trim();
  if (realIp) return realIp.slice(0, 64);

  const forwarded = h.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first.slice(0, 64);
  }

  return "";
}

function parseTimestampList(rawValue: string | null | undefined, now: number, windowMs: number): number[] {
  if (!rawValue) return [];
  try {
    const parsed = JSON.parse(rawValue);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .map((v) => Number(v))
      .filter((ts) => Number.isFinite(ts) && ts > 0 && now - ts < windowMs);
  } catch {
    return [];
  }
}

export async function checkIpRateLimit(
  scope: "order" | "upload",
  ip: string,
  maxRequests: number,
  windowMs: number
): Promise<{ allowed: boolean; retryAfterSec: number }> {
  if (!ip || !process.env.DATABASE_URL) {
    return { allowed: true, retryAfterSec: 0 };
  }

  try {
    const key = `rl_${scope}_${hashIpShort(ip)}`;
    const row = await db.query.config.findFirst({
      where: eq(config.key, key),
    });

    const now = Date.now();
    const recent = parseTimestampList(row?.value, now, windowMs);

    if (recent.length >= maxRequests) {
      const oldest = Math.min(...recent);
      const retryAfterSec = Math.max(1, Math.ceil((oldest + windowMs - now) / 1000));
      return { allowed: false, retryAfterSec };
    }

    return { allowed: true, retryAfterSec: 0 };
  } catch {
    return { allowed: true, retryAfterSec: 0 };
  }
}

export async function recordIpRateLimit(
  scope: "order" | "upload",
  ip: string,
  windowMs: number
): Promise<void> {
  if (!ip || !process.env.DATABASE_URL) return;

  try {
    const key = `rl_${scope}_${hashIpShort(ip)}`;
    const existing = await db.query.config.findFirst({
      where: eq(config.key, key),
    });

    const now = Date.now();
    const recent = parseTimestampList(existing?.value, now, windowMs);
    recent.push(now);
    const trimmed = recent.slice(-20);
    const serialized = JSON.stringify(trimmed);

    if (existing) {
      await db.update(config).set({ value: serialized }).where(eq(config.key, key));
    } else {
      await db.insert(config).values({ key, value: serialized });
    }
  } catch {
    // Fail-open so transient DB errors don't block legitimate checkout
  }
}
