import Link from "next/link";
import { Search, ShoppingBag } from "lucide-react";
import { CloverLogo } from "@/components/ui/CloverLogo";

export function Navbar() {
  return (
    <header className="sticky top-0 z-50 w-full max-w-full bg-[#0a0e0c]/90 backdrop-blur-md text-white border-b border-[#1e2a23]">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 h-14 sm:h-16 px-4 sm:px-6">
        <Link
          href="/"
          prefetch={false}
          className="flex shrink-0 items-center transition-opacity hover:opacity-90"
        >
          <CloverLogo variant="full" />
        </Link>

        <nav
          className="hidden md:flex items-center gap-1 text-sm"
          aria-label="Navigasi utama"
        >
          <Link
            href="/#katalog"
            prefetch={false}
            className="inline-flex min-h-11 items-center rounded-lg px-3 py-2 font-medium text-[#9eb0a6] hover:text-white hover:bg-[#161e1a] transition-colors"
          >
            Katalog
          </Link>
          <Link
            href="/#cara-order"
            prefetch={false}
            className="inline-flex min-h-11 items-center rounded-lg px-3 py-2 font-medium text-[#9eb0a6] hover:text-white hover:bg-[#161e1a] transition-colors"
          >
            Cara Order
          </Link>
          <Link
            href="/#faq"
            prefetch={false}
            className="inline-flex min-h-11 items-center rounded-lg px-3 py-2 font-medium text-[#9eb0a6] hover:text-white hover:bg-[#161e1a] transition-colors"
          >
            FAQ
          </Link>
        </nav>

        <div className="flex items-center gap-2 shrink-0">
          <Link
            href="/cek-order"
            prefetch={false}
            className="inline-flex items-center justify-center gap-1.5 min-h-11 px-3 sm:px-3.5 rounded-xl text-xs sm:text-sm font-semibold border border-[#1e2a23] bg-[#111714] text-[#e6eee9] hover:border-[#00b869]/50 hover:bg-[#161e1a] hover:text-white transition-colors"
          >
            <Search className="h-3.5 w-3.5 shrink-0 text-[#9eb0a6]" aria-hidden="true" />
            <span className="hidden min-[390px]:inline">Lacak Order</span>
            <span className="min-[390px]:hidden">Lacak</span>
          </Link>
          <Link
            href="/#katalog"
            prefetch={false}
            className="inline-flex items-center justify-center gap-1.5 min-h-11 px-3.5 sm:px-4 rounded-xl text-xs sm:text-sm font-bold bg-[#00b869] text-[#05120b] hover:bg-[#00cf76] active:scale-[0.98] transition-colors"
          >
            <ShoppingBag className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>Top Up</span>
          </Link>
        </div>
      </div>
    </header>
  );
}
