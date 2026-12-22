"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { logoutAdminAction } from "@/app/actions/auth";
import { CloverIcon } from "@/components/ui/CloverLogo";
import { LayoutDashboard, Settings, LogOut, ExternalLink } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function AdminHeader() {
  const pathname = usePathname();

  const isOrdersActive = pathname === "/admin" || pathname.startsWith("/admin/order");
  const isSettingsActive = pathname.startsWith("/admin/settings");

  return (
    <header className="sticky top-0 z-40 border-b border-[#1e2a23] bg-[#111714]/95 backdrop-blur-md">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        {/* Desktop Header */}
        <div className="hidden md:flex h-16 items-center justify-between gap-4">
          <div className="flex items-center gap-6">
            <Link href="/admin" className="flex items-center gap-2.5 transition-opacity hover:opacity-90">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#00b869]/30 bg-[#0a0e0c] text-[#00b869]">
                <CloverIcon className="h-5 w-5 text-[#00b869]" />
              </span>
              <div className="flex flex-col">
                <span className="font-heading text-sm font-bold leading-tight tracking-tight text-white">
                  Admin Portal
                </span>
                <span className="text-[11px] font-medium text-[#9eb0a6]">cloverbux</span>
              </div>
            </Link>

            <div className="h-5 w-px bg-[#1e2a23]" aria-hidden="true" />

            <nav className="flex items-center gap-1.5 text-sm" aria-label="Menu Admin Desktop">
              <Link
                href="/admin"
                className={cn(
                  "flex min-h-9 items-center gap-2 rounded-xl border px-3.5 py-1.5 text-sm font-semibold transition-colors",
                  isOrdersActive
                    ? "border-[#00b869]/45 bg-[#00b869]/12 text-[#00cf76]"
                    : "border-transparent text-[#9eb0a6] hover:bg-[#161e1a] hover:text-white"
                )}
              >
                <LayoutDashboard className="h-4 w-4" aria-hidden="true" />
                Pesanan
              </Link>
              <Link
                href="/admin/settings"
                className={cn(
                  "flex min-h-9 items-center gap-2 rounded-xl border px-3.5 py-1.5 text-sm font-semibold transition-colors",
                  isSettingsActive
                    ? "border-[#00b869]/45 bg-[#00b869]/12 text-[#00cf76]"
                    : "border-transparent text-[#9eb0a6] hover:bg-[#161e1a] hover:text-white"
                )}
              >
                <Settings className="h-4 w-4" aria-hidden="true" />
                Pengaturan
              </Link>
            </nav>
          </div>

          <div className="flex items-center gap-2.5">
            <Link
              href="/"
              target="_blank"
              rel="noreferrer"
              className={cn(
                buttonVariants({ variant: "ghost", size: "sm" }),
                "gap-1.5 text-[#9eb0a6] hover:text-white hover:bg-[#161e1a]"
              )}
            >
              Lihat web <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
            <form action={logoutAdminAction}>
              <button
                type="submit"
                className={cn(
                  buttonVariants({ variant: "outline", size: "sm" }),
                  "gap-1.5 border-rose-500/35 bg-rose-500/10 text-rose-300 hover:bg-rose-500/20 hover:border-rose-500/50 hover:text-rose-200"
                )}
              >
                <LogOut className="h-3.5 w-3.5" aria-hidden="true" /> Logout
              </button>
            </form>
          </div>
        </div>

        {/* Mobile Header */}
        <div className="flex md:hidden flex-col py-3 space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <Link href="/admin" className="flex items-center gap-2 min-w-0">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#00b869]/30 bg-[#0a0e0c] text-[#00b869]">
                <CloverIcon className="h-4.5 w-4.5 text-[#00b869]" />
              </span>
              <span className="font-heading text-sm font-bold text-white truncate">
                cloverbux Admin
              </span>
            </Link>

            <div className="flex items-center gap-1.5 shrink-0">
              <Link
                href="/"
                target="_blank"
                rel="noreferrer"
                className={cn(
                  buttonVariants({ variant: "ghost", size: "sm" }),
                  "min-h-11 px-2.5 text-xs text-[#9eb0a6] hover:text-white gap-1"
                )}
              >
                <span>Web</span>
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
              <form action={logoutAdminAction}>
                <button
                  type="submit"
                  className={cn(
                    buttonVariants({ variant: "outline", size: "sm" }),
                    "min-h-11 px-3 text-xs border-rose-500/35 bg-rose-500/10 text-rose-300 hover:bg-rose-500/20 gap-1.5"
                  )}
                >
                  <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Logout</span>
                </button>
              </form>
            </div>
          </div>

          <nav
            className="grid grid-cols-2 gap-1.5 rounded-xl border border-[#1e2a23] bg-[#0a0e0c] p-1"
            aria-label="Menu Admin Mobile"
          >
            <Link
              href="/admin"
              className={cn(
                "flex min-h-11 items-center justify-center gap-1.5 rounded-lg text-xs font-semibold transition-colors border",
                isOrdersActive
                  ? "border-[#00b869]/45 bg-[#00b869]/12 text-[#00cf76]"
                  : "border-transparent text-[#9eb0a6] hover:text-white"
              )}
            >
              <LayoutDashboard className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>Pesanan</span>
            </Link>
            <Link
              href="/admin/settings"
              className={cn(
                "flex min-h-11 items-center justify-center gap-1.5 rounded-lg text-xs font-semibold transition-colors border",
                isSettingsActive
                  ? "border-[#00b869]/45 bg-[#00b869]/12 text-[#00cf76]"
                  : "border-transparent text-[#9eb0a6] hover:text-white"
              )}
            >
              <Settings className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>Pengaturan</span>
            </Link>
          </nav>
        </div>
      </div>
    </header>
  );
}
