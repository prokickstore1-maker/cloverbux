import Link from "next/link";
import { formatRupiah } from "@/lib/utils";
import type { PricingItem } from "@/services/config";
import { ArrowRight } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";

interface PricingGridProps {
  items: PricingItem[];
}

const POPULAR_ROBUX = 6500;

export function PricingGrid({ items }: PricingGridProps) {
  const sorted = [...items].sort((a, b) => a.robux - b.robux);
  const popular = sorted.find((i) => i.robux === POPULAR_ROBUX);
  const bestUnit = sorted.reduce((best, i) => (i.price / i.robux < best.price / best.robux ? i : best));

  const groups = [
    { title: "Nominal kecil", items: sorted.filter((i) => i.robux < 10000) },
    { title: "Nominal besar", items: sorted.filter((i) => i.robux >= 10000) },
  ].filter((g) => g.items.length > 0);

  const card = (item: PricingItem) => {
    const isPopular = item.robux === POPULAR_ROBUX;
    const isBest = item.robux === bestUnit.robux;
    const unit = item.price / item.robux;
    const bestUnitPrice = bestUnit.price / bestUnit.robux;
    const ratio = bestUnitPrice / unit;

    return (
      <Link
        key={item.robux}
        href={`/topup/roblox?package=rbx-${item.robux}`}
        prefetch={false}
        aria-label={`Pilih paket ${item.robux} Robux seharga ${formatRupiah(item.price)}`}
        className={`group relative flex min-h-[112px] flex-col justify-between overflow-hidden rounded-2xl border p-4 transition-colors duration-150 ${
          isPopular
            ? "border-[#00b869]/60 bg-[#00b869]/10 hover:border-[#00b869]"
            : "border-[#1e2a23] bg-[#111714] hover:border-[#00b869]/50 hover:bg-[#161e1a]"
        }`}
      >
        {isPopular && (
          <span className="absolute right-3 top-3 rounded-md border border-[#00b869]/40 bg-[#00b869]/15 px-2 py-0.5 text-[10px] font-bold text-[#00cf76]">
            Terlaris
          </span>
        )}
        <div>
          <span className="block text-3xl font-extrabold tabular-nums leading-none tracking-tight text-white sm:text-4xl">
            {item.robux.toLocaleString("id-ID")}
          </span>
          <span className="mt-1 block text-xs font-medium text-[#9eb0a6]">
            Robux
          </span>
        </div>
        <div className="mt-3">
          <span className="block text-sm font-bold tabular-nums text-[#00cf76]">
            {formatRupiah(item.price)}
          </span>
          <span className="mt-1 flex items-center justify-between text-[11px] text-[#9eb0a6]">
            <span className="tabular-nums">Rp {Math.round(unit)}/R$</span>
            {isBest && <span className="font-semibold text-[#34d399]">Hemat</span>}
          </span>
          <span className="mt-2 block h-1 overflow-hidden rounded-full bg-[#0a0e0c] border border-[#1e2a23]">
            <span
              className={`block h-full rounded-full ${isPopular ? "bg-[#00b869]" : "bg-[#859a8e]"}`}
              style={{ width: `${Math.max(6, Math.round(ratio * 100))}%` }}
            />
          </span>
        </div>
      </Link>
    );
  };

  return (
    <section id="paket" className="py-12 sm:py-16 bg-[#0a0e0c]">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold text-[#00cf76]">Harga transparan</p>
            <h2 className="mt-1 text-2xl font-extrabold tracking-tight text-white sm:text-3xl font-heading">
              Pilih paket Robux
            </h2>
          </div>
          {popular && (
            <p className="hidden text-sm text-[#9eb0a6] sm:block">
              Paling banyak dipilih:{" "}
              <span className="font-semibold text-white tabular-nums">
                {popular.robux.toLocaleString("id-ID")} R$
              </span>
            </p>
          )}
        </div>

        <div className="mt-7 space-y-8">
          {groups.map((group) => (
            <div key={group.title}>
              <div className="mb-3 flex items-center gap-3">
                <h3 className="text-xs font-semibold text-[#9eb0a6]">{group.title}</h3>
                <span className="h-px flex-1 bg-[#1e2a23]" />
              </div>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
                {group.items.map(card)}
              </div>
            </div>
          ))}
        </div>

        <div className="mt-8 rounded-2xl border border-[#1e2a23] bg-[#111714] p-4 sm:p-5 sm:flex sm:items-center sm:justify-between">
          <p className="text-sm text-[#9eb0a6]">
            Klik paket untuk lanjut ke pemesanan. Harga tampil sebelum Anda membayar.
          </p>
          <Link
            href="/topup/roblox"
            prefetch={false}
            className={`${buttonVariants({ variant: "outline" })} mt-3 min-h-11 w-full sm:mt-0 sm:w-auto`}
          >
            Lihat semua di halaman pesan <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
}
