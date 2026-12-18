"use client";

import { useState } from "react";
import Link from "next/link";
import { CheckCircle, Search, Home, MessageCircle, Copy, Check } from "lucide-react";
import { toast } from "sonner";
import { formatRupiah, cn } from "@/lib/utils";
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

  const normalizedWa = adminWhatsapp.replace(/[^\d]/g, "").replace(/^0/, "62");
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
      <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#161c18] border border-[#00b869]/50 text-[#00b869] shadow-lg shadow-[#00b869]/20">
        <CheckCircle className="h-8 w-8" aria-hidden="true" />
      </span>

      <h3 className="mt-4 text-2xl font-bold tracking-tight text-white font-heading">
        Pembayaran &amp; Bukti Transfer Diterima
      </h3>
      <p className="mt-1.5 text-sm text-zinc-400 max-w-md mx-auto leading-relaxed">
        Terima kasih sudah melakukan pembayaran! Kirimkan <strong className="text-[#00b869]">Kode Cek Status</strong> di bawah ini ke Admin WhatsApp untuk mendapatkan <strong className="text-white">Order ID</strong> pelacakan pesanan Anda.
      </p>

      {/* Highlighted Kode Cek Status Box */}
      <div className="mx-auto mt-5 max-w-md rounded-xl border border-[#00b869]/45 bg-emerald-950/30 p-4 shadow-lg">
        <span className="block text-[11px] font-bold uppercase tracking-wider text-zinc-400">
          Kode Cek Status Anda
        </span>
        <div className="mt-2 flex items-center justify-center gap-2.5">
          <code className="rounded-lg border border-[#243028] bg-[#111613] px-4 py-2 font-mono text-xl font-extrabold tracking-widest text-[#00b869]">
            {order.code}
          </code>
          <button
            type="button"
            onClick={handleCopyCode}
            className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-[#243028] bg-[#111613] px-3 text-xs font-bold text-zinc-200 hover:border-[#00b869]/50 hover:text-white transition-colors cursor-pointer"
          >
            {copied ? <Check className="h-4 w-4 text-[#00b869]" /> : <Copy className="h-4 w-4 text-[#00b869]" />}
            {copied ? "Tersalin" : "Salin"}
          </button>
        </div>
      </div>

      <dl className="mx-auto mt-4 max-w-md divide-y divide-[#243028] rounded-xl border border-[#243028] bg-[#111613] px-4 text-left shadow-lg">
        {rows.map((r) => (
          <div key={r.label} className="flex items-center justify-between gap-4 py-2.5 text-sm">
            <dt className="text-zinc-400">{r.label}</dt>
            <dd className="text-right font-medium text-white">{r.value}</dd>
          </div>
        ))}
      </dl>

      {waHref && (
        <div className="mx-auto mt-5 max-w-md rounded-xl border border-[#00b869]/40 bg-emerald-950/25 p-4 text-center">
          <p className="text-sm text-zinc-200 leading-relaxed">
            Klik tombol di bawah untuk mengirimkan <strong>Kode Cek Status</strong> ke Admin WhatsApp. Admin akan memberikan <strong>Order ID</strong> Anda untuk dicek di halaman Lacak Order.
          </p>
          <a
            href={waHref}
            target="_blank"
            rel="noreferrer"
            className={cn(
              buttonVariants(),
              "mt-3 w-full bg-[#00b869] hover:bg-[#009e5a] text-[#08100b] font-bold shadow-md shadow-[#00b869]/20"
            )}
          >
            <MessageCircle className="h-4 w-4" /> Kirim Kode Cek ke Admin WA
          </a>
        </div>
      )}

      <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
        <Link
          href="/cek-order"
          prefetch={false}
          className={cn(
            buttonVariants({ variant: waHref ? "outline" : "default" }),
            waHref
              ? "border-[#243028] bg-[#111613] text-zinc-300 hover:bg-[#161c18] hover:text-white"
              : "bg-[#00b869] hover:bg-[#009e5a] text-[#08100b] font-bold shadow-md shadow-[#00b869]/20"
          )}
        >
          <Search className="h-4 w-4" /> Sudah dapat Order ID? Cek Status
        </Link>
        <Link
          href="/"
          prefetch={false}
          className={cn(buttonVariants({ variant: "outline" }), "border-[#243028] bg-[#111613] text-zinc-300 hover:bg-[#161c18] hover:text-white")}
        >
          <Home className="h-4 w-4" /> Kembali ke beranda
        </Link>
      </div>
    </div>
  );
}
