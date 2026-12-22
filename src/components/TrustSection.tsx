import { ShieldCheck, RotateCcw, MessageSquare, Clock, KeyRound, MessageCircle } from "lucide-react";
import { normalizeWhatsAppNumber } from "@/lib/utils";

export function TrustSection({
  whatsapp,
  serviceHours,
}: {
  whatsapp: string;
  serviceHours: string;
}) {
  const guaranteesList = [
    {
      icon: ShieldCheck,
      title: "100% Tanpa Password Akun",
      detail:
        "Kami hanya memerlukan User ID atau Username game Anda. Password akun tetap aman dan privasi terjaga.",
    },
    {
      icon: RotateCcw,
      title: "Kode Cek Unik di Setiap Transaksi",
      detail:
        "Setiap pesanan dibuat dengan Kode Cek 8 karakter. Jika ada kendala transfer, admin dapat menelusuri pesanan hingga tuntas.",
    },
    {
      icon: MessageSquare,
      title: "Layanan Customer Service Langsung",
      detail: `Hubungi admin via WhatsApp selama jam operasional ${serviceHours} untuk konfirmasi maupun bantuan pesanan.`,
    },
  ];

  const normalizedWa = normalizeWhatsAppNumber(whatsapp);

  return (
    <section
      className="border-b border-[#1e2a23] py-12 sm:py-16 bg-[#0d120f]"
      aria-label="Jaminan keamanan dan layanan"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
          <div className="lg:col-span-5 space-y-5">
            <div>
              <h2 className="text-xl sm:text-3xl font-extrabold tracking-tight text-white font-heading">
                Jaminan Keamanan &amp; Layanan
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-[#9eb0a6]">
                Kami mengutamakan keamanan akun dan alur verifikasi yang jelas agar setiap transaksi top up berjalan tenang.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-2.5 text-xs text-[#e6eee9]">
              <div className="flex items-center gap-2 rounded-xl border border-[#1e2a23] bg-[#111714] px-3 py-2.5">
                <KeyRound className="h-4 w-4 text-[#00b869] shrink-0" aria-hidden="true" />
                <span className="font-medium">Tanpa Password</span>
              </div>
              <div className="flex items-center gap-2 rounded-xl border border-[#1e2a23] bg-[#111714] px-3 py-2.5">
                <ShieldCheck className="h-4 w-4 text-[#00b869] shrink-0" aria-hidden="true" />
                <span className="font-medium">Kode Cek Unik</span>
              </div>
              <div className="flex items-center gap-2 rounded-xl border border-[#1e2a23] bg-[#111714] px-3 py-2.5">
                <MessageSquare className="h-4 w-4 text-[#00b869] shrink-0" aria-hidden="true" />
                <span className="font-medium">Direct Seller</span>
              </div>
              <div className="flex items-center gap-2 rounded-xl border border-[#1e2a23] bg-[#111714] px-3 py-2.5">
                <Clock className="h-4 w-4 text-[#00b869] shrink-0" aria-hidden="true" />
                <span className="font-medium truncate">{serviceHours}</span>
              </div>
            </div>

            {normalizedWa && (
              <div className="rounded-2xl border border-[#1e2a23] bg-[#111714] p-4 space-y-3">
                <p className="text-xs sm:text-sm text-[#e6eee9]">
                  Ada pertanyaan sebelum top up atau butuh bantuan cek pesanan?
                </p>
                <a
                  href={`https://wa.me/${normalizedWa}?text=${encodeURIComponent(
                    "Halo cloverbux, saya ingin bertanya soal pembelian top up game."
                  )}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex min-h-11 w-full sm:w-auto items-center justify-center gap-2 rounded-xl bg-[#00b869] px-5 text-sm font-bold text-[#05120b] hover:bg-[#00cf76] transition-colors"
                >
                  <MessageCircle className="h-4 w-4" aria-hidden="true" />
                  <span>Chat Admin WhatsApp</span>
                </a>
              </div>
            )}
          </div>

          <div className="lg:col-span-7 divide-y divide-[#1e2a23] rounded-2xl border border-[#1e2a23] bg-[#111714]">
            {guaranteesList.map(({ icon: Icon, title, detail }) => (
              <article key={title} className="flex items-start gap-4 p-5 sm:p-6">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#1e2a23] bg-[#0a0e0c] text-[#00b869]">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  <h3 className="text-base sm:text-lg font-bold text-white font-heading">
                    {title}
                  </h3>
                  <p className="mt-1 text-sm leading-relaxed text-[#9eb0a6]">
                    {detail}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
