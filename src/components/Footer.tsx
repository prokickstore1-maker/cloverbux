import Link from "next/link";
import { ShieldCheck } from "lucide-react";
import { CloverLogo } from "@/components/ui/CloverLogo";

const gameLinks = [
  { href: "/topup/roblox", label: "Roblox (Robux)" },
  { href: "/topup/mlbb", label: "Mobile Legends" },
  { href: "/topup/freefire", label: "Free Fire" },
  { href: "/topup/pubg", label: "PUBG Mobile" },
  { href: "/topup/fcmobile", label: "FC Mobile" },
];

const navLinks = [
  { href: "/", label: "Beranda" },
  { href: "/#cara-order", label: "Cara Order" },
  { href: "/cek-order", label: "Lacak Order" },
  { href: "/aktivasi", label: "Aktivasi Pesanan" },
  { href: "/#faq", label: "FAQ" },
];

export function Footer() {
  return (
    <footer className="w-full max-w-full min-w-0 overflow-hidden border-t border-[#1e2a23] bg-[#0a0e0c] text-white">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 py-10 sm:py-14">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12 md:gap-8">
          <div className="md:col-span-6 space-y-4">
            <CloverLogo variant="full" />
            <p className="max-w-sm text-sm leading-relaxed text-[#9eb0a6]">
              Platform top up game direct seller untuk Roblox, Mobile Legends, Free Fire, PUBG Mobile, dan FC Mobile. Proses jelas, terpantau lewat Kode Cek Status dan Admin WhatsApp.
            </p>
            <div className="inline-flex items-center gap-2 rounded-lg border border-[#1e2a23] bg-[#111714] px-3 py-1.5 text-xs font-medium text-[#e6eee9]">
              <ShieldCheck className="h-3.5 w-3.5 text-[#00b869] shrink-0" aria-hidden="true" />
              <span>Tanpa Password • Direct Seller</span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-8 md:col-span-6 md:justify-items-end">
            <div>
              <h2 className="text-xs font-bold uppercase tracking-wider text-white mb-3">
                Game Populer
              </h2>
              <ul className="space-y-2.5 text-sm">
                {gameLinks.map((l) => (
                  <li key={l.href}>
                    <Link
                      href={l.href}
                      prefetch={false}
                      className="text-[#9eb0a6] hover:text-[#00cf76] transition-colors"
                    >
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h2 className="text-xs font-bold uppercase tracking-wider text-white mb-3">
                Navigasi
              </h2>
              <ul className="space-y-2.5 text-sm">
                {navLinks.map((l) => (
                  <li key={l.href}>
                    <Link
                      href={l.href}
                      prefetch={false}
                      className="text-[#9eb0a6] hover:text-[#00cf76] transition-colors"
                    >
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-10 border-t border-[#1e2a23] pt-6 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[#859a8e]">
          <p>© {new Date().getFullYear()} cloverbux. Seluruh hak cipta dilindungi.</p>
          <p>Roblox adalah merek dagang Roblox Corporation.</p>
        </div>
      </div>
    </footer>
  );
}
