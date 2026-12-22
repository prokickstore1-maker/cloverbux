"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { formatRupiah, formatDate } from "@/lib/utils";
import { Eye, Search, User, Gamepad2, Coins, ArrowRight } from "lucide-react";
import { Input } from "@/components/ui/input";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface OrdersTableProps {
  orders: any[];
}

export const statusLabels: Record<string, string> = {
  pending_payment: "Menunggu bayar",
  waiting_verify: "Menunggu verifikasi",
  approved: "Disetujui",
  processing: "Diproses",
  completed: "Selesai",
  rejected: "Ditolak",
  expired: "Kedaluwarsa",
};

export const statusBadge: Record<string, string> = {
  pending_payment: "border-amber-500/35 bg-amber-500/10 text-amber-300",
  waiting_verify: "border-sky-500/35 bg-sky-500/10 text-sky-300",
  approved: "border-emerald-500/35 bg-emerald-500/10 text-emerald-300",
  processing: "border-cyan-500/35 bg-cyan-500/10 text-cyan-300",
  completed: "border-[#00b869]/45 bg-[#00b869]/15 text-[#34d399]",
  rejected: "border-rose-500/35 bg-rose-500/10 text-rose-300",
  expired: "border-[#1e2a23] bg-[#161e1a] text-[#9eb0a6]",
};

const filters = ["all", "waiting_verify", "approved", "processing", "completed", "rejected"];

const filterLabels: Record<string, string> = {
  all: "Semua",
  waiting_verify: "Menunggu verifikasi",
  approved: "Disetujui",
  processing: "Diproses",
  completed: "Selesai",
  rejected: "Ditolak",
};

export function OrdersTable({ orders }: OrdersTableProps) {
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");

  const counts = useMemo(() => {
    const map: Record<string, number> = { all: orders.length };
    for (const o of orders) {
      map[o.status] = (map[o.status] || 0) + 1;
    }
    return map;
  }, [orders]);

  const filteredOrders = orders.filter((o) => {
    const matchesFilter = filter === "all" || o.status === filter;
    const q = search.toLowerCase();
    const matchesSearch =
      search === "" ||
      o.orderId.toLowerCase().includes(q) ||
      o.code.toLowerCase().includes(q) ||
      o.name.toLowerCase().includes(q) ||
      (o.robloxUsername && o.robloxUsername.toLowerCase().includes(q)) ||
      (o.gameUserId && o.gameUserId.toLowerCase().includes(q)) ||
      (o.itemName && o.itemName.toLowerCase().includes(q)) ||
      (o.game && o.game.toLowerCase().includes(q));
    return matchesFilter && matchesSearch;
  });

  return (
    <div className="space-y-4">
      {/* Search and Filters */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="relative w-full lg:max-w-sm">
          <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#859a8e]" aria-hidden="true" />
          <Input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari Order ID, kode, nama, ID..."
            aria-label="Cari pesanan"
            className="pl-10 text-sm bg-[#111714] border-[#1e2a23]"
          />
        </div>

        <div
          className="flex items-center gap-1.5 overflow-x-auto pb-1 lg:pb-0 -mx-1 px-1"
          role="tablist"
          aria-label="Filter status pesanan"
        >
          {filters.map((st) => {
            const isActive = filter === st;
            const count = counts[st] || 0;
            return (
              <button
                key={st}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setFilter(st)}
                className={cn(
                  "inline-flex min-h-11 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl border px-3.5 text-xs sm:text-sm font-semibold transition-colors",
                  isActive
                    ? "border-[#00b869]/50 bg-[#00b869]/12 text-[#00cf76]"
                    : "border-[#1e2a23] bg-[#111714] text-[#9eb0a6] hover:text-white hover:bg-[#161e1a]"
                )}
              >
                <span>{filterLabels[st]}</span>
                <span
                  className={cn(
                    "rounded-md px-1.5 py-0.5 font-mono text-[10px] font-bold tabular-nums",
                    isActive
                      ? "bg-[#00b869]/20 text-[#00cf76]"
                      : "bg-[#0a0e0c] text-[#9eb0a6]"
                  )}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Mobile Card View (< md) */}
      <div className="space-y-3 md:hidden">
        {filteredOrders.length === 0 ? (
          <div className="rounded-2xl border border-[#1e2a23] bg-[#111714] p-6 text-center text-sm text-[#9eb0a6]">
            Tidak ada pesanan yang sesuai filter atau kata kunci pencarian.
          </div>
        ) : (
          filteredOrders.map((o) => (
            <div key={o.id} className="rounded-2xl border border-[#1e2a23] bg-[#111714] p-4 space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="font-mono text-sm font-bold tracking-tight text-white truncate">
                    {o.orderId}
                  </div>
                  <div className="font-mono text-xs text-[#9eb0a6]">
                    Kode cek: <span className="font-semibold text-[#e6eee9]">{o.code}</span>
                  </div>
                </div>
                <span
                  className={cn(
                    "inline-block shrink-0 whitespace-nowrap rounded-lg border px-2.5 py-0.5 text-xs font-semibold",
                    statusBadge[o.status] || "border-[#1e2a23] bg-[#161e1a] text-[#9eb0a6]"
                  )}
                >
                  {statusLabels[o.status] || o.status}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2.5 rounded-xl bg-[#0a0e0c] p-3 text-xs border border-[#1e2a23]">
                <div className="space-y-0.5 min-w-0">
                  <span className="text-[11px] text-[#9eb0a6] flex items-center gap-1">
                    <User className="h-3 w-3" aria-hidden="true" /> Pelanggan
                  </span>
                  <div className="font-semibold text-white truncate">{o.name}</div>
                  <div className="text-[11px] text-[#9eb0a6] font-mono truncate">{o.whatsapp}</div>
                </div>

                <div className="space-y-0.5 min-w-0">
                  <span className="text-[11px] text-[#9eb0a6] flex items-center gap-1">
                    <Gamepad2 className="h-3 w-3" aria-hidden="true" /> Akun / ID
                  </span>
                  <div className="font-semibold text-white truncate">
                    {o.gameUserId || o.robloxUsername || "-"}
                    {o.gameZoneId ? ` (${o.gameZoneId})` : ""}
                  </div>
                  <div className="text-[10px] uppercase font-bold text-[#00cf76]">
                    {o.game || "roblox"}
                  </div>
                </div>

                <div className="space-y-0.5 border-t border-[#1e2a23] pt-2 min-w-0">
                  <span className="text-[11px] text-[#9eb0a6] flex items-center gap-1">
                    <Coins className="h-3 w-3" aria-hidden="true" /> Item / Paket
                  </span>
                  <div className="font-bold text-white truncate">
                    {o.itemName || `${(o.robuxAmount ?? 0).toLocaleString("id-ID")} R$`}
                  </div>
                </div>

                <div className="space-y-0.5 border-t border-[#1e2a23] pt-2 min-w-0">
                  <span className="text-[11px] text-[#9eb0a6]">Total Bayar</span>
                  <div className="font-bold text-[#00cf76] tabular-nums">
                    {formatRupiah(o.totalPrice)}
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between gap-2 pt-0.5">
                <span className="text-xs text-[#9eb0a6]">{formatDate(o.createdAt)}</span>
                <Link
                  href={`/admin/order/${o.id}`}
                  className={cn(
                    buttonVariants({ variant: "outline", size: "sm" }),
                    "min-h-11 px-3.5 text-xs gap-1.5"
                  )}
                >
                  <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Detail</span>
                  <ArrowRight className="h-3 w-3 opacity-70" aria-hidden="true" />
                </Link>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Desktop Table View (>= md) */}
      <div className="hidden md:block overflow-x-auto rounded-2xl border border-[#1e2a23] bg-[#111714]">
        <table className="w-full min-w-[780px] text-left text-sm">
          <thead className="border-b border-[#1e2a23] bg-[#0e1411] text-xs uppercase tracking-wider text-[#9eb0a6]">
            <tr>
              <th className="p-4 font-semibold">Order ID</th>
              <th className="p-4 font-semibold">Pelanggan</th>
              <th className="p-4 font-semibold">Game &amp; Akun</th>
              <th className="p-4 font-semibold">Item / Paket</th>
              <th className="p-4 font-semibold">Total bayar</th>
              <th className="p-4 font-semibold">Status</th>
              <th className="p-4 font-semibold">Tanggal</th>
              <th className="p-4 text-right font-semibold">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#1e2a23]">
            {filteredOrders.length === 0 ? (
              <tr>
                <td colSpan={8} className="p-10 text-center text-sm text-[#9eb0a6]">
                  Tidak ada pesanan yang sesuai filter atau kata kunci pencarian.
                </td>
              </tr>
            ) : (
              filteredOrders.map((o) => (
                <tr key={o.id} className="transition-colors duration-150 hover:bg-[#161e1a]">
                  <td className="p-4">
                    <div className="font-mono text-sm font-semibold text-white">{o.orderId}</div>
                    <div className="font-mono text-xs text-[#9eb0a6]">Kode: {o.code}</div>
                  </td>
                  <td className="p-4">
                    <div className="font-semibold text-white">{o.name}</div>
                    <div className="text-xs font-mono text-[#9eb0a6]">{o.whatsapp}</div>
                  </td>
                  <td className="p-4">
                    <div className="font-medium text-[#e6eee9]">
                      {o.gameUserId || o.robloxUsername || "-"}
                      {o.gameZoneId ? ` (${o.gameZoneId})` : ""}
                    </div>
                    <span className="mt-1 inline-block rounded-md bg-[#0a0e0c] px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#00cf76] border border-[#1e2a23]">
                      {o.game || "roblox"}
                    </span>
                  </td>
                  <td className="p-4 font-medium text-[#e6eee9]">
                    {o.itemName || `${(o.robuxAmount ?? 0).toLocaleString("id-ID")} R$`}
                  </td>
                  <td className="p-4 font-bold text-[#00cf76] tabular-nums">
                    {formatRupiah(o.totalPrice)}
                  </td>
                  <td className="p-4">
                    <span
                      className={cn(
                        "inline-block whitespace-nowrap rounded-lg border px-2.5 py-0.5 text-xs font-semibold",
                        statusBadge[o.status] || "border-[#1e2a23] bg-[#161e1a] text-[#9eb0a6]"
                      )}
                    >
                      {statusLabels[o.status] || o.status}
                    </span>
                  </td>
                  <td className="p-4 text-xs text-[#9eb0a6] whitespace-nowrap">{formatDate(o.createdAt)}</td>
                  <td className="p-4 text-right">
                    <Link
                      href={`/admin/order/${o.id}`}
                      className={cn(buttonVariants({ variant: "outline", size: "sm" }), "min-h-11")}
                    >
                      <Eye className="h-3.5 w-3.5" aria-hidden="true" /> Detail
                    </Link>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
