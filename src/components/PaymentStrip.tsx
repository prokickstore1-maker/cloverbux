import type { RekeningItem } from "@/services/config";
import { PaymentBadge } from "@/components/ui/PaymentLogos";
import { CreditCard } from "lucide-react";

export function PaymentStrip({
  rekeningList,
}: {
  rekeningList: RekeningItem[];
  qrImageUrl?: string;
}) {
  const rawList = [
    "QRIS",
    ...(rekeningList && rekeningList.length > 0
      ? rekeningList.map((r) => r.bank)
      : ["BCA", "BRI", "DANA", "GoPay"]),
  ];

  const uniqueMethods = Array.from(
    new Set(
      rawList.map((m) => {
        const u = m.toUpperCase().trim();
        if (u.includes("GOPAY")) return "GoPay";
        if (u.includes("QRIS")) return "QRIS";
        if (u.includes("BCA")) return "BCA";
        if (u.includes("BRI")) return "BRI";
        if (u.includes("DANA")) return "DANA";
        if (u.includes("MANDIRI")) return "Mandiri";
        if (u.includes("SHOPEE")) return "ShopeePay";
        return m.trim();
      })
    )
  );

  return (
    <section
      className="w-full max-w-full min-w-0 overflow-hidden border-b border-[#1e2a23] bg-[#0a0e0c] py-8 sm:py-10"
      aria-label="Metode pembayaran resmi"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="rounded-2xl border border-[#1e2a23] bg-[#111714] px-5 py-5 sm:px-7 sm:py-6 flex flex-col md:flex-row items-center justify-between gap-5">
          <div className="flex items-center gap-3.5 text-center md:text-left">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#0a0e0c] border border-[#1e2a23] text-[#00b869] shrink-0">
              <CreditCard className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <h2 className="text-sm sm:text-base font-bold text-white font-heading">
                Metode Pembayaran Resmi
              </h2>
              <p className="text-xs sm:text-sm text-[#9eb0a6]">
                Transfer tepat sesuai nominal kode unik lewat QRIS, bank, atau e-wallet.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center md:justify-end gap-2 sm:gap-2.5">
            {uniqueMethods.map((method) => (
              <PaymentBadge key={method} method={method} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
