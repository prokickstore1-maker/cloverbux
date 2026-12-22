"use client";

import { useState } from "react";
import Link from "next/link";
import { ChevronDown, Search } from "lucide-react";
import { cn } from "@/lib/utils";

const faqs = [
  {
    q: "Berapa lama proses pengiriman Robux di cloverbux?",
    a: "Setelah bukti transfer diverifikasi admin, pengiriman memakan waktu 5 hingga 30 menit pada jam operasional.",
  },
  {
    q: "Metode apa yang digunakan untuk mengirimkan Robux?",
    a: "Pengiriman dilakukan via Group Payout resmi atau pembelian Game Pass langsung dari akun Roblox Anda secara legal.",
  },
  {
    q: "Apakah akun game saya aman? Butuh password?",
    a: "100% aman. Kami tidak pernah meminta password akun Anda. Kami hanya memerlukan username Roblox atau User ID game Anda saja.",
  },
  {
    q: "Bagaimana cara memeriksa status pesanan saya?",
    a: "Setelah pembayaran dan unggah bukti transfer, Anda akan menerima Kode Cek Status 8 karakter. Kirimkan kode tersebut ke Admin WhatsApp untuk mendapatkan Order ID resmi yang dapat dilacak di halaman Lacak Order.",
  },
];

export function FaqSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section
      id="faq"
      className="w-full max-w-full min-w-0 overflow-hidden bg-[#0a0e0c] py-12 sm:py-16 scroll-mt-16"
      aria-label="Pertanyaan umum"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
          <div className="lg:col-span-4 space-y-4">
            <div>
              <h2 className="text-xl sm:text-3xl font-extrabold tracking-tight text-white font-heading">
                Pertanyaan Umum
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-[#9eb0a6]">
                Informasi singkat mengenai proses pengiriman, keamanan akun, dan pelacakan order di cloverbux.
              </p>
            </div>
            <Link
              href="/cek-order"
              prefetch={false}
              className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-[#1e2a23] bg-[#111714] px-4 text-sm font-semibold text-[#e6eee9] hover:border-[#00b869]/50 hover:text-white transition-colors"
            >
              <Search className="h-4 w-4 text-[#00b869]" aria-hidden="true" />
              <span>Buka Lacak Order</span>
            </Link>
          </div>

          <div className="lg:col-span-8 space-y-3">
            {faqs.map((faq, idx) => {
              const isOpen = openIndex === idx;
              return (
                <div
                  key={faq.q}
                  className={cn(
                    "rounded-2xl border bg-[#111714] transition-colors",
                    isOpen ? "border-[#00b869]/40" : "border-[#1e2a23]"
                  )}
                >
                  <button
                    type="button"
                    onClick={() => setOpenIndex(isOpen ? null : idx)}
                    aria-expanded={isOpen}
                    className="flex w-full min-h-13 items-center justify-between gap-4 px-5 py-4 text-left text-sm sm:text-base font-semibold text-white hover:text-[#00cf76] transition-colors"
                  >
                    <span>{faq.q}</span>
                    <ChevronDown
                      aria-hidden="true"
                      className={cn(
                        "h-4 w-4 shrink-0 text-[#9eb0a6] transition-transform duration-200",
                        isOpen && "rotate-180 text-[#00b869]"
                      )}
                    />
                  </button>
                  <div className="accordion" data-open={isOpen}>
                    <div>
                      <p className="px-5 pb-5 text-sm leading-relaxed text-[#9eb0a6]">
                        {faq.a}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
