import { NextRequest, NextResponse } from "next/server";
import { findHardcodedOrder } from "@/lib/hardcoded-orders";

const WINDOW_MS = 60_000;
const MAX_REQ = 30;
const hits = new Map<string, { count: number; reset: number }>();

function rateLimited(key: string): boolean {
  const now = Date.now();
  if (hits.size > 1000) {
    for (const [k, rec] of hits) if (rec.reset <= now) hits.delete(k);
  }
  const rec = hits.get(key);
  if (!rec || rec.reset <= now) {
    hits.set(key, { count: 1, reset: now + WINDOW_MS });
    return false;
  }
  rec.count += 1;
  return rec.count > MAX_REQ;
}

async function verifyRobloxUsername(usernameInput: string): Promise<{
  ok: boolean;
  canonicalUsername?: string;
  error?: string;
}> {
  if (!/^[a-zA-Z0-9_]{3,20}$/.test(usernameInput)) {
    return {
      ok: false,
      error: "Format Username Roblox tidak valid (3–20 karakter, huruf/angka/underscore).",
    };
  }

  try {
    const res = await fetch("https://users.roblox.com/v1/usernames/users", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ usernames: [usernameInput], excludeBannedUsers: false }),
      signal: AbortSignal.timeout(6000),
    });

    if (!res.ok) {
      return { ok: true, canonicalUsername: usernameInput };
    }

    const json = await res.json();
    const user = Array.isArray(json?.data) ? json.data[0] : null;
    if (!user) {
      return {
        ok: false,
        error: "Username Roblox tidak ditemukan. Periksa kembali ejaan Anda.",
      };
    }

    return {
      ok: true,
      canonicalUsername: typeof user.name === "string" ? user.name : usernameInput,
    };
  } catch {
    return { ok: true, canonicalUsername: usernameInput };
  }
}

export async function GET(req: NextRequest) {
  const ip =
    req.headers.get("cf-connecting-ip")?.trim() ||
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    "unknown";

  if (rateLimited(ip)) {
    return NextResponse.json({ error: "Terlalu banyak permintaan" }, { status: 429 });
  }

  const { searchParams } = new URL(req.url);
  const q = searchParams.get("q")?.trim();
  const username = searchParams.get("username")?.trim();

  if (!username) {
    return NextResponse.json(
      { error: "Verifikasi Username Roblox wajib dilakukan terlebih dahulu." },
      { status: 400 }
    );
  }

  if (!q) {
    return NextResponse.json({ error: "Order ID wajib diisi." }, { status: 400 });
  }
  if (q.length < 3 || q.length > 64) {
    return NextResponse.json({ error: "Format pencarian tidak valid." }, { status: 400 });
  }

  const robloxCheck = await verifyRobloxUsername(username);
  if (!robloxCheck.ok) {
    return NextResponse.json({ error: robloxCheck.error }, { status: 400 });
  }

  const found = findHardcodedOrder(q);

  if (!found) {
    return NextResponse.json(
      { error: "Order ID tidak ditemukan. Pastikan Anda memasukkan Order ID yang diberikan oleh Admin WhatsApp (bukan Kode Cek 8 karakter)." },
      { status: 404 }
    );
  }

  const order = {
    ...found,
    gameUserId: robloxCheck.canonicalUsername || username,
  };

  return NextResponse.json({ order });
}
