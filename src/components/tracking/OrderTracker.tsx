"use client";

import { useEffect, useState } from "react";
import { Search, Loader2, UserCheck, CheckCircle2, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { CloverIcon } from "@/components/ui/CloverLogo";
import { QrisDisplay } from "@/components/ui/QrisDisplay";
import { normalizeWhatsAppNumber } from "@/lib/utils";

interface OrderTrackerProps {
  initialCode?: string;
  initialOrder?: any;
  adminWhatsapp?: string;
  qrImageUrl?: string;
}

interface VerifiedRobloxAccount {
  username: string;
  nickname: string;
  avatarUrl?: string;
}

const statusMap: Record<string, { label: string; className: string; desc: string }> = {
  pending: {
    label: "Pending",
    className: "border-amber-500/35 bg-amber-500/10 text-amber-300 font-semibold",
    desc: "Pesanan ini membutuhkan aktivasi akun sebelum dapat diproses dan dikirimkan.",
  },
  pending_payment: {
    label: "Menunggu pembayaran",
    className: "border-amber-500/35 bg-amber-500/10 text-amber-300",
    desc: "Silakan selesaikan pembayaran dan unggah bukti transfer.",
  },
  waiting_verify: {
    label: "Menunggu verifikasi",
    className: "border-sky-500/35 bg-sky-500/10 text-sky-300",
    desc: "Bukti transfer diterima. Tim cloverbux sedang memverifikasi pembayaran Anda.",
  },
  approved: {
    label: "Pembayaran disetujui",
    className: "border-emerald-500/35 bg-emerald-500/10 text-emerald-300",
    desc: "Pembayaran terverifikasi. Pesanan masuk antrean pengiriman.",
  },
  processing: {
    label: "Sedang dikirim",
    className: "border-cyan-500/35 bg-cyan-500/10 text-cyan-300",
    desc: "Item pesanan sedang diproses dan dikirim langsung ke akun Anda.",
  },
  completed: {
    label: "Pesanan selesai",
    className: "border-[#00b869]/45 bg-[#00b869]/15 text-[#34d399] font-semibold",
    desc: "Pesanan berhasil dikirim ke akun Anda. Terima kasih telah top up di cloverbux!",
  },
  rejected: {
    label: "Pesanan ditolak",
    className: "border-rose-500/35 bg-rose-500/10 text-rose-300",
    desc: "Pesanan dibatalkan atau bukti transfer tidak valid.",
  },
  expired: {
    label: "Kedaluwarsa",
    className: "border-[#1e2a23] bg-[#161e1a] text-[#9eb0a6]",
    desc: "Batas waktu transfer 24 jam telah habis.",
  },
};

export function OrderTracker({
  initialCode,
  initialOrder,
  adminWhatsapp = "",
  qrImageUrl = "",
}: OrderTrackerProps) {
  const [robloxUsername, setRobloxUsername] = useState("");
  const [verifiedAccount, setVerifiedAccount] = useState<VerifiedRobloxAccount | null>(null);
  const [verifyingUser, setVerifyingUser] = useState(false);

  const [query, setQuery] = useState(initialCode || "");
  const [order, setOrder] = useState<any>(initialOrder || null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (initialCode) return;
    const codeFromUrl = new URLSearchParams(window.location.search).get("code")?.trim();
    if (codeFromUrl) {
      setQuery(codeFromUrl.toUpperCase());
    }
  }, [initialCode]);

  const fetchOrderStatus = async (codeToCheck: string, validUsername: string) => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch(
        `/api/order/check?q=${encodeURIComponent(codeToCheck)}&username=${encodeURIComponent(validUsername)}`
      );
      const data = await res.json();
      if (!res.ok || !data.order) {
        setError(data.error || "Order ID tidak ditemukan. Pastikan Anda memasukkan Order ID dari Admin WhatsApp.");
        setOrder(null);
      } else {
        setOrder(data.order);
      }
    } catch {
      setError("Gagal menghubungkan ke server.");
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyUsername = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = robloxUsername.trim();
    if (!trimmed) {
      setError("Masukkan Username Roblox Anda terlebih dahulu.");
      return;
    }

    setVerifyingUser(true);
    setError("");
    try {
      const res = await fetch("/api/game/validate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ game: "roblox", userId: trimmed }),
      });
      const data = await res.json();

      if (!res.ok && data?.status !== "unavailable") {
        setError(data?.message || data?.error || "Gagal memverifikasi Username Roblox. Coba lagi sebentar.");
        return;
      }

      if (data.status === "not_found") {
        setError(data.message || "Akun Roblox tidak ditemukan. Periksa kembali username Anda.");
        setVerifiedAccount(null);
        return;
      }

      const canonical = data.username || trimmed;
      const account: VerifiedRobloxAccount = {
        username: canonical,
        nickname: data.nickname || canonical,
        avatarUrl: data.avatarUrl,
      };
      setVerifiedAccount(account);
      setRobloxUsername(canonical);

      if (query.trim()) {
        await fetchOrderStatus(query.trim(), canonical);
      }
    } catch {
      setError("Gagal menghubungkan ke server verifikasi Roblox.");
    } finally {
      setVerifyingUser(false);
    }
  };

  const handleResetUsername = () => {
    setVerifiedAccount(null);
    setOrder(null);
    setError("");
  };

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!verifiedAccount) {
      setError("Verifikasi Username Roblox Anda terlebih dahulu.");
      return;
    }
    if (!query.trim()) return;
    await fetchOrderStatus(query.trim(), verifiedAccount.username);
  };

  const currentStatus = order ? statusMap[order.status] || statusMap.pending : null;
  const normalizedWa = normalizeWhatsAppNumber(adminWhatsapp);

  const detailRows =
    order && verifiedAccount
      ? [
          ["Order ID", order.orderId],
          ["Game", order.game ? String(order.game).toUpperCase() : "ROBLOX"],
          ["Username Roblox", `@${verifiedAccount.username}`],
        ]
      : [];

  return (
    <Card className="mx-auto max-w-xl p-5 sm:p-7 bg-[#111714] border-[#1e2a23] text-white">
      {/* 2-step indicator */}
      <ol className="mb-6 grid grid-cols-2 gap-2.5" aria-label="Tahapan cek status pesanan">
        <li
          className={`flex items-center gap-2 rounded-xl border px-3 py-2 text-xs font-semibold ${
            !verifiedAccount
              ? "border-[#00b869]/60 bg-[#00b869]/10 text-[#00cf76]"
              : "border-[#1e2a23] bg-[#0a0e0c] text-[#e6eee9]"
          }`}
        >
          <span
            className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-lg font-mono text-[11px] font-bold ${
              verifiedAccount
                ? "bg-[#00b869] text-[#05120b]"
                : "bg-[#00b869]/20 text-[#00cf76]"
            }`}
          >
            {verifiedAccount ? <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" /> : "1"}
          </span>
          <span className="truncate">1. Verifikasi Roblox</span>
        </li>
        <li
          className={`flex items-center gap-2 rounded-xl border px-3 py-2 text-xs font-semibold ${
            verifiedAccount
              ? "border-[#00b869]/60 bg-[#00b869]/10 text-[#00cf76]"
              : "border-[#1e2a23] bg-[#0a0e0c] text-[#859a8e]"
          }`}
        >
          <span
            className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-lg font-mono text-[11px] font-bold ${
              verifiedAccount
                ? "bg-[#00b869] text-[#05120b]"
                : "bg-[#161e1a] text-[#859a8e]"
            }`}
          >
            2
          </span>
          <span className="truncate">2. Cek Order ID</span>
        </li>
      </ol>

      <div className="flex items-center justify-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#00cf76] mb-1">
        <CloverIcon className="h-3.5 w-3.5 text-[#00b869]" />
        <span>Lacak Pesanan cloverbux</span>
      </div>
      <h2 className="text-center text-xl sm:text-2xl font-bold tracking-tight text-white font-heading">
        Status Pesanan
      </h2>
      <p className="mt-1 text-center text-sm text-[#9eb0a6]">
        {verifiedAccount
          ? "Masukkan Order ID resmi yang diberikan oleh Admin WhatsApp."
          : "Langkah 1: Verifikasi Username Roblox Anda sebelum mengecek Order ID."}
      </p>

      {!verifiedAccount ? (
        <form onSubmit={handleVerifyUsername} className="mt-6 space-y-3">
          <div>
            <label htmlFor="roblox-track-username" className="block text-sm font-semibold text-[#e6eee9] mb-1.5">
              Username Roblox <span className="text-[#00b869]">*</span>
            </label>
            <div className="flex flex-col sm:flex-row gap-2">
              <Input
                id="roblox-track-username"
                type="text"
                value={robloxUsername}
                onChange={(e) => setRobloxUsername(e.target.value)}
                placeholder="Masukkan username Roblox Anda"
                aria-label="Username Roblox"
                autoComplete="off"
                className="min-w-0 bg-[#0a0e0c] border-[#1e2a23] text-white placeholder:text-[#859a8e] focus-visible:ring-[#00b869]"
              />
              <Button
                type="submit"
                disabled={verifyingUser || !robloxUsername.trim()}
                className="h-11 px-5 bg-[#00b869] hover:bg-[#00cf76] text-[#05120b] font-bold shrink-0"
              >
                {verifyingUser ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <UserCheck className="h-4 w-4" aria-hidden="true" />}
                Verifikasi
              </Button>
            </div>
          </div>
          {query && (
            <p className="text-xs text-[#9eb0a6]">
              Order ID <strong className="font-mono text-[#00cf76]">{query}</strong> tersimpan dan akan otomatis dicek setelah username terverifikasi.
            </p>
          )}
        </form>
      ) : (
        <>
          {/* Verified Account Badge */}
          <div className="mt-5 flex items-center justify-between gap-3 rounded-xl border border-[#00b869]/40 bg-[#00b869]/10 px-3.5 py-2.5 text-xs sm:text-sm text-emerald-200">
            <div className="flex items-center gap-2.5 min-w-0">
              {verifiedAccount.avatarUrl && (
                <img
                  src={verifiedAccount.avatarUrl}
                  alt={`Avatar ${verifiedAccount.nickname}`}
                  width={36}
                  height={36}
                  className="h-9 w-9 rounded-full border border-[#00b869]/50 bg-[#0a0e0c] object-cover shrink-0"
                />
              )}
              <div className="min-w-0">
                <div className="flex items-center gap-1.5 font-bold text-white truncate">
                  <span className="truncate">{verifiedAccount.nickname}</span>
                  <CheckCircle2 className="h-4 w-4 text-[#00b869] shrink-0" aria-hidden="true" />
                </div>
                <span className="block text-xs text-[#34d399] truncate">@{verifiedAccount.username}</span>
              </div>
            </div>
            <button
              type="button"
              onClick={handleResetUsername}
              className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-[#1e2a23] bg-[#0a0e0c] px-3 py-1.5 text-xs font-semibold text-[#e6eee9] hover:text-white hover:border-[#00b869]/50 transition-colors shrink-0"
            >
              <RefreshCw className="h-3 w-3" aria-hidden="true" />
              Ganti
            </button>
          </div>

          <form onSubmit={handleSearch} className="mt-4">
            <label htmlFor="order-code-input" className="block text-sm font-semibold text-[#e6eee9] mb-1.5">
              Order ID dari Admin WA <span className="text-[#00b869]">*</span>
            </label>
            <div className="flex flex-col sm:flex-row gap-2">
              <Input
                id="order-code-input"
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value.toUpperCase())}
                placeholder="Masukkan Order ID dari Admin WA"
                aria-label="Order ID dari Admin WA"
                className="min-w-0 font-mono uppercase bg-[#0a0e0c] border-[#1e2a23] text-white placeholder:text-[#859a8e] focus-visible:ring-[#00b869]"
              />
              <Button
                type="submit"
                disabled={loading || !query.trim()}
                className="h-11 px-5 bg-[#00b869] hover:bg-[#00cf76] text-[#05120b] font-bold shrink-0"
              >
                {loading ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <Search className="h-4 w-4" aria-hidden="true" />}
                Cari
              </Button>
            </div>
          </form>
        </>
      )}

      {error && (
        <p className="mt-4 rounded-xl border border-rose-500/35 bg-rose-500/10 p-3 text-sm text-rose-300" role="alert">
          {error}
        </p>
      )}

      {verifiedAccount && order && currentStatus ? (
        <div className="mt-6 border-t border-[#1e2a23] pt-5">
          <div className="flex items-center justify-between gap-3">
            <span className="text-sm text-[#9eb0a6]">Status pesanan</span>
            <Badge variant="outline" className={currentStatus.className}>
              {currentStatus.label}
            </Badge>
          </div>
          <p className="mt-3 rounded-xl bg-[#0a0e0c] border border-[#1e2a23] p-3.5 text-sm leading-6 text-[#e6eee9]">
            {currentStatus.desc}
          </p>

          {order.adminNote && (
            <p className="mt-3 rounded-xl border border-amber-500/35 bg-amber-500/10 p-3 text-sm text-amber-200">
              <strong className="text-amber-300">Catatan admin:</strong> {order.adminNote}
            </p>
          )}

          {order.requiresActivation && qrImageUrl && (
            <QrisDisplay
              src={qrImageUrl}
              alt="QRIS Aktivasi Pesanan"
              title="QRIS Aktivasi Akun"
              subtitle="Scan QRIS di atas untuk menyelesaikan aktivasi pesanan Anda."
              className="mt-4"
            />
          )}

          <dl className="mt-4 divide-y divide-[#1e2a23] rounded-xl border border-[#1e2a23] bg-[#0a0e0c] px-4 text-sm">
            {detailRows.map(([label, value]) => (
              <div key={label} className="flex justify-between gap-4 py-3">
                <dt className="text-[#9eb0a6]">{label}</dt>
                <dd className="text-right font-semibold text-white font-mono">{value}</dd>
              </div>
            ))}
          </dl>

          <div className="mt-5 text-center">
            {normalizedWa && (
              <a
                href={`https://wa.me/${normalizedWa}?text=${encodeURIComponent(
                  `Halo Admin cloverbux, saya (@${verifiedAccount.username}) ingin menanyakan status pesanan saya dengan Order ID: ${order.orderId}`
                )}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex min-h-11 items-center text-sm font-semibold text-[#00cf76] underline underline-offset-4 transition-colors duration-150 hover:text-white"
              >
                Butuh bantuan? Hubungi admin via WhatsApp
              </a>
            )}
          </div>
        </div>
      ) : (
        <p className="mt-5 rounded-xl bg-[#0a0e0c] border border-[#1e2a23] p-3.5 text-sm text-[#9eb0a6]">
          {verifiedAccount
            ? "Akun Roblox berhasil diverifikasi. Masukkan Order ID yang Anda terima dari Admin WhatsApp di atas."
            : "Masukkan Username Roblox Anda terlebih dahulu. Setelah pembayaran, kirimkan Kode Cek ke Admin WhatsApp untuk mendapatkan Order ID."}
        </p>
      )}
    </Card>
  );
}
