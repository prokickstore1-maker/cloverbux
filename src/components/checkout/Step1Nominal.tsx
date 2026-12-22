import type { PricingItem } from "@/services/config";
import { formatRupiah, cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Check } from "lucide-react";

interface Step1Props {
  pricing: PricingItem[];
  selectedRobux: number | null;
  onSelect: (robux: number, price: number) => void;
  onNext: () => void;
}

export function Step1Nominal({ pricing, selectedRobux, onSelect, onNext }: Step1Props) {
  return (
    <div>
      <h2 className="text-lg font-bold text-white font-heading">Pilih nominal Robux</h2>
      <p className="mt-1 text-sm text-[#9eb0a6]">
        Pilih jumlah Robux yang ingin Anda beli.
      </p>

      {pricing.length === 0 ? (
        <div className="mt-5 rounded-2xl border border-dashed border-[#1e2a23] bg-[#0a0e0c] p-8 text-center">
          <p className="text-sm font-semibold text-[#e6eee9]">Belum ada paket Robux tersedia.</p>
          <p className="mt-1 text-xs text-[#9eb0a6]">Silakan hubungi admin untuk bantuan pemesanan.</p>
        </div>
      ) : (
        <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3">
          {pricing.map((item) => {
            const isSelected = selectedRobux === item.robux;
            return (
              <button
                type="button"
                key={item.robux}
                onClick={() => onSelect(item.robux, item.price)}
                aria-pressed={isSelected}
                className={cn(
                  "relative rounded-xl border p-4 text-left transition-colors duration-150",
                  isSelected
                    ? "border-[#00b869] bg-[#00b869]/10 text-white ring-1 ring-[#00b869]/40"
                    : "border-[#1e2a23] bg-[#0a0e0c] text-[#e6eee9] hover:border-[#00b869]/50 hover:bg-[#161e1a]"
                )}
              >
                <span
                  aria-hidden="true"
                  className={cn(
                    "absolute right-3 top-3 flex h-5 w-5 items-center justify-center rounded-md border transition-colors duration-150",
                    isSelected
                      ? "border-[#00b869] bg-[#00b869] text-[#05120b]"
                      : "border-[#2a3931] bg-[#111714] text-transparent"
                  )}
                >
                  <Check className="h-3 w-3" strokeWidth={3} />
                </span>
                <div className={cn("text-xs font-semibold", isSelected ? "text-[#00cf76]" : "text-[#9eb0a6]")}>
                  Robux
                </div>
                <div className="mt-1 pr-7 text-xl font-bold tracking-tight tabular-nums text-white">
                  {item.robux.toLocaleString("id-ID")}
                </div>
                <div className={cn("mt-2 text-sm font-bold tabular-nums", isSelected ? "text-[#00cf76]" : "text-[#34d399]")}>
                  {formatRupiah(item.price)}
                </div>
              </button>
            );
          })}
        </div>
      )}

      <p aria-live="polite" className="mt-4 rounded-xl border border-[#1e2a23] bg-[#0a0e0c] px-4 py-3 text-sm text-[#e6eee9] tabular-nums">
        {selectedRobux
          ? `Pilihan Anda: ${selectedRobux.toLocaleString("id-ID")} R$ seharga ${formatRupiah(pricing.find((p) => p.robux === selectedRobux)?.price ?? 0)}.`
          : "Belum ada paket terpilih."}
      </p>

      <div className="mt-6 flex justify-end">
        <Button
          type="button"
          disabled={!selectedRobux}
          onClick={onNext}
          className="h-11 px-6 bg-[#00b869] hover:bg-[#00cf76] text-[#05120b] font-bold"
        >
          {selectedRobux ? `Lanjut ${selectedRobux.toLocaleString("id-ID")} R$` : "Lanjut ke data akun"}
        </Button>
      </div>
    </div>
  );
}
