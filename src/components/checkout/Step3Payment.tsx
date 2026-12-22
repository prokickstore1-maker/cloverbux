"use client";

import { useState } from "react";
import { formatRupiah } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Copy, Check, AlertCircle } from "lucide-react";
import { toast } from "sonner";
import { QrisDisplay } from "@/components/ui/QrisDisplay";

interface Step3Props {
  order: {
    orderId: string;
    totalPrice: number;
    uniqueCode: number;
    code: string;
  };
  rekeningList: Array<{ bank: string; nomor: string; atasNama: string }>;
  qrImageUrl?: string;
  onNext: () => void;
}

export function Step3Payment({ order, rekeningList, qrImageUrl, onNext }: Step3Props) {
  const [copiedBank, setCopiedBank] = useState<string | null>(null);

  const copy = async (text: string, label: string) => {
    try {
      await navigator.clipboard.writeText(text);
      toast.success(`${label} disalin ke clipboard`);
    } catch {
      toast.error("Gagal menyalin ke clipboard");
    }
    setCopiedBank(label.replace("Rekening ", ""));
    setTimeout(() => setCopiedBank(null), 2000);
  };

  return (
    <div>
      <h2 className="text-lg font-bold text-white font-heading">Transfer pembayaran</h2>
      <p className="mt-1 text-sm text-[#9eb0a6]">
        Transfer tepat sesuai total tagihan agar verifikasi berjalan otomatis &amp; lancar.
      </p>

      <div className="mt-4 rounded-2xl border border-[#1e2a23] bg-[#0a0e0c] p-4 sm:p-5">
        <div className="flex items-center justify-between gap-3">
          <span className="text-sm text-[#9eb0a6]">Total tagihan</span>
          <Badge variant="outline" className="border-[#00b869]/35 bg-[#00b869]/10 text-[#00cf76] text-xs font-semibold">
            Kode unik +{order.uniqueCode}
          </Badge>
        </div>
        <div className="mt-2 flex flex-wrap items-baseline justify-between gap-3">
          <span className="text-3xl font-extrabold tracking-tight text-white tabular-nums">{formatRupiah(order.totalPrice)}</span>
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={() => copy(String(order.totalPrice), "Nominal transfer")}
            className="min-h-11 text-[#00cf76] hover:text-white hover:bg-[#1a241f]"
          >
            <Copy className="h-4 w-4" aria-hidden="true" /> Salin nominal
          </Button>
        </div>
        <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 border-t border-[#1e2a23] pt-3 text-xs text-[#9eb0a6]">
          <span>
            Kode Cek Status: <code className="font-mono font-bold text-[#00cf76]">{order.code}</code>
          </span>
        </div>
      </div>

      <div className="mt-6">
        <h3 className="text-sm font-semibold text-[#e6eee9]">Rekening &amp; Metode Pembayaran</h3>
        {qrImageUrl && (
          <QrisDisplay
            src={qrImageUrl}
            alt="QRIS pembayaran cloverbux"
            title="QRIS Pembayaran"
            subtitle="Scan QRIS cloverbux untuk membayar."
            className="mt-3"
          />
        )}
        <ul className="mt-3 space-y-2.5">
          {rekeningList.map((rek) => (
            <li
              key={`${rek.bank}-${rek.nomor}`}
              className="flex items-center justify-between gap-3 rounded-xl border border-[#1e2a23] bg-[#0a0e0c] p-3.5 hover:border-[#00b869]/50 transition-colors"
            >
              <div className="min-w-0">
                <span className="text-sm font-bold text-white">{rek.bank}</span>
                <p className="text-xs text-[#9eb0a6]">a.n. {rek.atasNama}</p>
                <code className="mt-1 block font-mono text-sm font-semibold text-[#e6eee9] tabular-nums">{rek.nomor}</code>
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => copy(rek.nomor, `Rekening ${rek.bank}`)}
                className="min-h-11 shrink-0 border-[#1e2a23] bg-[#111714] text-[#e6eee9] hover:bg-[#161e1a] hover:text-[#00cf76]"
              >
                {copiedBank === rek.bank ? (
                  <><Check className="h-4 w-4 text-[#00b869]" aria-hidden="true" /> Tersalin</>
                ) : (
                  <><Copy className="h-4 w-4" aria-hidden="true" /> Salin</>
                )}
              </Button>
            </li>
          ))}
        </ul>
      </div>

      <p className="mt-4 flex items-start gap-2.5 rounded-xl border border-[#1e2a23] bg-[#0a0e0c] p-3.5 text-sm text-[#e6eee9]">
        <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#00b869]" aria-hidden="true" />
        Simpan screenshot struk transfer Anda untuk diunggah pada langkah berikutnya.
      </p>

      <div className="mt-6 flex justify-end">
        <Button
          type="button"
          onClick={onNext}
          className="h-11 px-6 bg-[#00b869] hover:bg-[#00cf76] text-[#05120b] font-bold"
        >
          Saya sudah transfer
        </Button>
      </div>
    </div>
  );
}
