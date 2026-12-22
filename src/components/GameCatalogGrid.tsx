import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

const GAME_CARDS = [
  {
    id: "roblox",
    name: "Roblox",
    currency: "Robux",
    art: "/games/art/roblox.jpg",
    imgClass: "h-full w-full object-cover object-center",
  },
  {
    id: "mlbb",
    name: "Mobile Legends",
    currency: "Diamonds",
    art: "/games/art/mlbb.png",
    imgClass: "h-full w-full object-cover object-top",
  },
  {
    id: "freefire",
    name: "Free Fire",
    currency: "Diamonds",
    art: "/games/art/freefire.webp",
    imgClass: "h-full w-full object-cover object-top",
  },
  {
    id: "pubg",
    name: "PUBG Mobile",
    currency: "UC",
    art: "/games/art/pubg.jpg",
    imgClass: "h-full w-full object-cover object-top",
  },
  {
    id: "fcmobile",
    name: "FC Mobile",
    currency: "FC Points",
    art: "/games/art/fcmobile.jpg",
    imgClass: "h-full w-full object-cover object-[center_30%] scale-110",
  },
];

export function GameCatalogGrid() {
  return (
    <section
      id="katalog"
      className="py-8 sm:py-12 border-b border-[#1e2a23] bg-[#0a0e0c] scroll-mt-16"
      aria-label="Katalog Game"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-6 sm:mb-8">
          <div>
            <h2 className="text-xl sm:text-3xl font-extrabold tracking-tight text-white font-heading">
              Pilih Game &amp; Mulai Top Up
            </h2>
            <p className="mt-1 text-xs sm:text-sm text-[#9eb0a6]">
              Klik game untuk memilih nominal dan melanjutkan pembayaran.
            </p>
          </div>
          <span className="font-mono text-xs text-[#9eb0a6]">
            {GAME_CARDS.length} layanan tersedia
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 sm:gap-4">
          {GAME_CARDS.map((game, index) => (
            <Link
              key={game.id}
              href={`/topup/${game.id}`}
              prefetch={false}
              className="group relative overflow-hidden rounded-2xl border border-[#1e2a23] bg-[#111714] aspect-[3/4] transition-all duration-200 hover:-translate-y-1 hover:border-[#00b869]/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00b869]"
            >
              <img
                src={game.art}
                alt={game.name}
                width={300}
                height={400}
                loading={index < 2 ? "eager" : "lazy"}
                fetchPriority={index < 2 ? "high" : undefined}
                className={`${game.imgClass} transition-transform duration-300 group-hover:scale-105`}
              />

              <div
                aria-hidden="true"
                className="absolute inset-x-0 bottom-0 h-[55%] bg-gradient-to-t from-[#070b09] via-[#0a0e0c]/80 to-transparent pointer-events-none"
              />

              <div className="absolute inset-x-0 bottom-0 p-3.5 sm:p-4 flex items-end justify-between gap-2">
                <div className="min-w-0">
                  <span className="block font-mono text-[10px] sm:text-[11px] font-semibold uppercase tracking-wider text-[#00cf76]">
                    {game.currency}
                  </span>
                  <h3 className="mt-0.5 font-heading text-sm sm:text-base font-extrabold text-white truncate">
                    {game.name}
                  </h3>
                </div>
                <span
                  aria-hidden="true"
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-white/15 bg-[#0a0e0c]/80 text-white transition-colors group-hover:border-[#00b869] group-hover:bg-[#00b869] group-hover:text-[#05120b]"
                >
                  <ArrowUpRight className="h-4 w-4" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
