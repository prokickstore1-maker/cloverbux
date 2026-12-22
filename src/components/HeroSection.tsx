import Link from "next/link";
import { ArrowRight, Clock, Search, ShieldCheck } from "lucide-react";
import { GAME_LIST } from "@/lib/games";

export function HeroSection({
  bannerUrl = "",
  serviceHours = "09.00–22.00 WIB",
}: {
  bannerUrl?: string;
  serviceHours?: string;
}) {
  return (
    <section className="relative w-full max-w-full overflow-hidden border-b border-[#1e2a23] bg-[#0a0e0c]">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 pt-6 pb-6 sm:pt-9 sm:pb-8">
        {bannerUrl ? (
          <Link
            href="#katalog"
            prefetch={false}
            className="mb-5 sm:mb-6 block overflow-hidden rounded-2xl border border-[#1e2a23] bg-[#111714]"
          >
            <img
              src={bannerUrl}
              alt="Banner promo cloverbux"
              width={1200}
              height={400}
              fetchPriority="high"
              className="aspect-[21/7] max-h-60 w-full object-cover"
            />
          </Link>
        ) : null}

        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 lg:items-center lg:gap-8">
          <div className="lg:col-span-7">
            <h1 className="max-w-2xl text-2xl min-[390px]:text-[28px] sm:text-4xl lg:text-[42px] font-extrabold leading-[1.12] tracking-tight text-white font-heading">
              Top Up Robux &amp; Game Favorit, Langsung ke Akun Tanpa Ribet.
            </h1>

            <p className="mt-2.5 max-w-xl text-sm sm:text-base leading-relaxed text-[#9eb0a6]">
              Cukup masukkan User ID atau Username tanpa password. Bayar via QRIS atau transfer bank dan pantau pesanan lewat Admin WhatsApp.
            </p>

            <div className="mt-5 flex flex-col items-stretch sm:flex-row sm:items-center gap-2.5">
              <Link
                href="#katalog"
                prefetch={false}
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[#00b869] px-6 text-sm font-extrabold text-[#05120b] hover:bg-[#00cf76] transition-colors"
              >
                <span>Pilih Game</span>
                <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
              </Link>
              <Link
                href="/cek-order"
                prefetch={false}
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-[#1e2a23] bg-[#111714] px-5 text-sm font-semibold text-[#e6eee9] hover:border-[#00b869]/50 hover:bg-[#161e1a] hover:text-white transition-colors"
              >
                <Search className="h-4 w-4 text-[#9eb0a6] shrink-0" aria-hidden="true" />
                <span>Lacak Pesanan</span>
              </Link>
            </div>
          </div>

          <aside className="lg:col-span-5 rounded-2xl border border-[#1e2a23] bg-[#111714] p-4 sm:p-5">
            <div className="flex items-center justify-between gap-2 mb-3">
              <h2 className="text-xs font-bold text-white">
                Akses Cepat Top Up
              </h2>
              <span className="font-mono text-[11px] font-semibold text-[#00cf76]">
                5 Game
              </span>
            </div>

            <div className="flex flex-wrap gap-2">
              {GAME_LIST.map((game) => (
                <Link
                  key={game.id}
                  href={`/topup/${game.id}`}
                  prefetch={false}
                  className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-[#1e2a23] bg-[#0a0e0c] px-3 py-1.5 text-xs sm:text-sm font-semibold text-[#e6eee9] hover:border-[#00b869]/60 hover:text-white hover:bg-[#161e1a] transition-colors"
                >
                  <img
                    src={game.logoUrl}
                    alt=""
                    width={20}
                    height={20}
                    className="h-5 w-5 rounded-md object-cover shrink-0"
                  />
                  <span>{game.shortName}</span>
                </Link>
              ))}
            </div>

            <div className="mt-4 pt-3.5 border-t border-[#1e2a23] flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-[#9eb0a6]">
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="h-3.5 w-3.5 text-[#00b869] shrink-0" aria-hidden="true" />
                <span>Tanpa Password Akun</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Clock className="h-3.5 w-3.5 text-[#00b869] shrink-0" aria-hidden="true" />
                <span>Jam Layanan: {serviceHours}</span>
              </span>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}
