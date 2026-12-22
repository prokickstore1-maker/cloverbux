"use client";

import { useState } from "react";
import Link from "next/link";
import { CheckCircle, Search, Home, MessageCircle, Copy, Check } from "lucide-react";
import { toast } from "sonner";
import { formatRupiah, cn, normalizeWhatsAppNumber } from "@/lib/utils";
import { buttonVariants } from "@/components/ui/button";

interface Step5Props {
  order: {
    orderId: string;
    code: string;
    game?: string;
    itemName?: string;
    gameUserId?: string;
    gameZoneId?: string;
    robuxAmount?: number;
    totalPrice: number;
    robloxUsername?: string;
  };
  adminWhatsapp?: string;
}

export function Step5Success({ order, adminWhatsapp = "" }: Step5Props) {
  const [copied, setCopied] = useState(false);

  const accountText = order.gameZoneId
    ? `${order.gameUserId || order.robloxUsername} (Zone: ${order.gameZoneId})`
    : (order.gameUserId || order.robloxUsername || "-");

  const itemText = order.itemName || (order.robuxAmount ? `${order.robuxAmount.toLocaleString("id-ID")} Robux` : "-");
  const gameLabel = order.game ? order.game.toUpperCase() : "ROBLOX";

  const normalizedWa = normalizeWhatsAppNumber(adminWhatsapp);
  const waMessage = [
    "Halo Admin cloverbux, saya sudah bayar dan unggah bukti transfer:",
    "",
    `• Kode Cek Status: ${order.code}`,
    `• Game: ${gameLabel}`,
    `• ID Akun: ${accountText}`,
    `• Paket: ${itemText}`,
    `• Total Bayar: ${formatRupiah(order.totalPrice)}`,
    "",
    "Mohon dicek dan kirimkan Order ID pesanan saya untuk cek status. Terima kasih!",
  ].join("\n");

  const waHref = normalizedWa
    ? `https://wa.me/${normalizedWa}?text=${encodeURIComponent(waMessage)}`
    : "";

  const handleCopyCode = async () => {
    try {
      await navigator.clipboard.writeText(order.code);
      setCopied(true);
      toast.success("Kode Cek Status disalin!");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Gagal menyalin kode.");
    }
  };

  const rows = [
    { label: "Game", value: gameLabel },
    { label: "Akun / Player ID", value: accountText },
    { label: "Paket Item", value: itemText },
    { label: "Total dibayar", value: formatRupiah(order.totalPrice) },
  ];

  return (
    <div className="py-4 text-center">
      <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#00b869]/12 border border-[#00b869]/40 text-[#00b869]">
        <CheckCircle className="h-8 w-8" aria-hidden="true" />
      </span>

      <h2 className="mt-4 text-2xl font-extrabold tracking-tight text-white font-heading">
        Pembayaran &amp; Bukti Transfer Diterima
      </h2>
      <p className="mt-1.5 text-sm text-[#9eb0a6] max-w-md mx-auto leading-relaxed">
        Terima kasih sudah melakukan pembayaran! Kirimkan <strong className="text-[#00cf76]">Kode Cek Status</strong> di bawah ini ke Admin WhatsApp untuk mendapatkan <strong className="text-white">Order ID</strong> pelacakan pesanan Anda.
      </p>

      {/* Highlighted Kode Cek Status Box */}
      <div className="mx-auto mt-5 max-w-md rounded-2xl border border-[#00b869]/40 bg-[#00b869]/8 p-4">
        <span className="block text-[11px] font-bold uppercase tracking-wider text-[#9eb0a6]">
          Kode Cek Status Anda
        </span>
        <div className="mt-2.5 flex items-center justify-center gap-2.5">
          <code className="rounded-xl border border-[#1e2a23] bg-[#0a0e0c] px-4 py-2 font-mono text-xl font-extrabold tracking-widest text-[#00cf76]">
            {order.code}
          </code>
          <button
            type="button"
            onClick={handleCopyCode}
            className="inline-flex h-11 items-center gap-1.5 rounded-xl border border-[#1e2a23] bg-[#0a0e0c] px-3.5 text-xs font-bold text-[#e6eee9] hover:border-[#00b869]/60 hover:text-white transition-colors"
          >
            {copied ? <Check className="h-4 w-4 text-[#00b869]" aria-hidden="true" /> : <Copy className="h-4 w-4 text-[#00b869]" aria-hidden="true" />}
            {copied ? "Tersalin" : "Salin"}
          </button>
        </div>
      </div>

      <dl className="mx-auto mt-4 max-w-md divide-y divide-[#1e2a23] rounded-2xl border border-[#1e2a23] bg-[#0a0e0c] px-4 text-left">
        {rows.map((r) => (
          <div key={r.label} className="flex items-center justify-between gap-4 py-3 text-sm">
            <dt className="text-[#9eb0a6]">{r.label}</dt>
            <dd className="text-right font-semibold text-white tabular-nums">{r.value}</dd>
          </div>
        ))}
      </dl>

      {waHref && (
        <div className="mx-auto mt-5 max-w-md rounded-2xl border border-[#00b869]/35 bg-[#00b869]/8 p-4 text-center">
          <p className="text-sm text-[#e6eee9] leading-relaxed">
            Klik tombol di bawah untuk mengirimkan <strong>Kode Cek Status</strong> ke Admin WhatsApp. Admin akan memberikan <strong>Order ID</strong> Anda untuk dicek di halaman Lacak Order.
          </p>
          <a
            href={waHref}
            target="_blank"
            rel="noreferrer"
            className={cn(
              buttonVariants(),
              "mt-3.5 h-11 w-full bg-[#00b869] hover:bg-[#00cf76] text-[#05120b] font-bold"
            )}
          >
            <MessageCircle className="h-4 w-4" aria-hidden="true" /> Kirim Kode Cek ke Admin WA
          </a>
        </div>
      )}

      <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
        <Link
          href="/cek-order"
          prefetch={false}
          className={cn(
            buttonVariants({ variant: waHref ? "outline" : "default" }),
            waHref
              ? "h-11 border-[#1e2a23] bg-[#0a0e0c] text-[#e6eee9] hover:bg-[#161e1a] hover:text-white"
              : "h-11 bg-[#00b869] hover:bg-[#00cf76] text-[#05120b] font-bold"
          )}
        >
          <Search className="h-4 w-4" aria-hidden="true" /> Sudah dapat Order ID? Cek Status
        </Link>
        <Link
          href="/"
          prefetch={false}
          className={cn(buttonVariants({ variant: "outline" }), "h-11 border-[#1e2a23] bg-[#0a0e0c] text-[#e6eee9] hover:bg-[#161e1a] hover:text-white")}
        >
          <Home className="h-4 w-4" aria-hidden="true" /> Kembali ke beranda
        </Link>
      </div>
    </div>
  );
}
