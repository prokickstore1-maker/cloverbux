import Link from "next/link";
import { notFound } from "next/navigation";
import { Metadata } from "next";
import { Check, ShieldCheck, QrCode, MessageCircle } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { DynamicCheckoutWizard } from "@/components/checkout/DynamicCheckoutWizard";
import { getGameConfig, GAME_LIST } from "@/lib/games";
import { getConfigValue, RekeningItem } from "@/services/config";
import {
  DEFAULT_ADMIN_WHATSAPP,
  DEFAULT_REKENING,
  getDefaultPackagesForGame,
  UniversalGamePackage,
} from "@/services/defaults";
import { cn } from "@/lib/utils";

export const dynamic = "force-dynamic";

interface PageProps {
  params: Promise<{ game: string }>;
  searchParams: Promise<{ package?: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { game } = await params;
  const config = getGameConfig(game);
  if (!config) return { title: "Game Tidak Ditemukan" };

  return {
    title: `Top Up ${config.name} Murah & Cepat - cloverbux`,
    description: `Beli ${config.currencyName} ${config.name} resmi dan instan di cloverbux. Proses cepat langsung ke akun, pembayaran via QRIS dan Transfer Bank.`,
  };
}

export default async function TopupGamePage({ params, searchParams }: PageProps) {
  const { game } = await params;
  const { package: initialPackageId } = await searchParams;

  const gameConfig = getGameConfig(game);
  if (!gameConfig) {
    notFound();
  }

  const defaultPackages = getDefaultPackagesForGame(gameConfig.id);
  const [rawPackages, rekeningList, qrImageUrl, adminWhatsapp] = await Promise.all([
    getConfigValue<any[]>(gameConfig.configKey, defaultPackages),
    getConfigValue<RekeningItem[]>("rekening", DEFAULT_REKENING),
    getConfigValue<string>("qr_image_url", ""),
    getConfigValue<string>("admin_whatsapp", DEFAULT_ADMIN_WHATSAPP),
  ]);

  const packages: UniversalGamePackage[] = (
    rawPackages && rawPackages.length > 0 ? rawPackages : defaultPackages
  ).map((p: any, idx: number) => {
    const amount = Number(p.amount ?? p.robux ?? 0);
    const isRoblox = gameConfig.id === "roblox";
    const defaultId = isRoblox ? `rbx-${amount}` : `${gameConfig.id}-${amount || idx}`;
    const defaultName = isRoblox
      ? `${amount.toLocaleString("id-ID")} Robux`
      : `${amount.toLocaleString("id-ID")} ${gameConfig.currencyName}`;

    return {
      id: String(p.id || defaultId),
      name: String(p.name || defaultName),
      amount,
      price: Number(p.price) || 0,
      popular: Boolean(p.popular || (isRoblox && amount === 6500)),
    };
  });

  return (
    <div className="flex min-h-screen w-full max-w-full min-w-0 flex-col overflow-x-hidden bg-background">
      <Navbar />

      <main className="flex-1 w-full min-w-0 max-w-full overflow-x-hidden py-6 sm:py-10">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
            {/* Sidebar Kiri: Identitas Game & Switcher */}
            <aside className="lg:col-span-4 lg:sticky lg:top-22 space-y-4">
              <div className="overflow-hidden rounded-2xl border border-[#1e2a23] bg-[#111714]">
                <div className="relative aspect-[16/9] w-full overflow-hidden bg-[#0a0e0c]">
                  <img
                    src={gameConfig.logoUrl}
                    alt={gameConfig.name}
                    width={640}
                    height={360}
                    fetchPriority="high"
                    className="h-full w-full object-cover object-center"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-x-0 bottom-0 h-2/3 bg-gradient-to-t from-[#111714] via-[#111714]/60 to-transparent"
                  />
                  <span className="absolute bottom-3 left-4 rounded-lg border border-white/10 bg-[#0a0e0c]/85 px-2.5 py-1 font-mono text-[11px] font-semibold uppercase tracking-wider text-[#00cf76]">
                    {gameConfig.currencyName}
                  </span>
                </div>

                <div className="p-5 space-y-4">
                  <div>
                    <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-white font-heading">
                      Top Up {gameConfig.name}
                    </h1>
                    <p className="mt-0.5 text-xs font-medium text-[#9eb0a6]">
                      {gameConfig.publisher}
                    </p>
                    <p className="mt-2.5 text-sm leading-relaxed text-[#e6eee9]/90">
                      {gameConfig.tagline}.
                    </p>
                  </div>

                  <ul className="space-y-2 border-t border-[#1e2a23] pt-4 text-xs sm:text-sm text-[#e6eee9]">
                    <li className="flex items-center gap-2.5">
                      <ShieldCheck className="h-4 w-4 shrink-0 text-[#00b869]" aria-hidden="true" />
                      <span>Tanpa Password</span>
                    </li>
                    <li className="flex items-center gap-2.5">
                      <QrCode className="h-4 w-4 shrink-0 text-[#00b869]" aria-hidden="true" />
                      <span>QRIS &amp; Transfer Bank</span>
                    </li>
                    <li className="flex items-center gap-2.5">
                      <MessageCircle className="h-4 w-4 shrink-0 text-[#00b869]" aria-hidden="true" />
                      <span>Konfirmasi Admin WA</span>
                    </li>
                  </ul>
                </div>
              </div>

              <nav
                aria-label="Ganti game lain"
                className="rounded-2xl border border-[#1e2a23] bg-[#111714] p-4"
              >
                <h2 className="text-xs font-bold text-[#9eb0a6] mb-3">
                  Ganti Game Lain
                </h2>
                <div className="flex flex-wrap gap-2 lg:flex-col lg:gap-1.5">
                  {GAME_LIST.map((g) => {
                    const isActive = g.id === gameConfig.id;
                    return (
                      <Link
                        key={g.id}
                        href={`/topup/${g.id}`}
                        prefetch={false}
                        className={cn(
                          "inline-flex min-h-10 items-center justify-between gap-2.5 rounded-xl border px-3 py-2 text-xs sm:text-sm font-semibold transition-colors",
                          isActive
                            ? "border-[#00b869]/60 bg-[#00b869]/12 text-[#00cf76]"
                            : "border-[#1e2a23] bg-[#0a0e0c] text-[#e6eee9] hover:border-[#00b869]/40 hover:bg-[#161e1a] hover:text-white"
                        )}
                      >
                        <span className="flex items-center gap-2.5 min-w-0">
                          <img
                            src={g.logoUrl}
                            alt=""
                            width={20}
                            height={20}
                            className="h-5 w-5 rounded-md object-cover shrink-0"
                          />
                          <span className="truncate">{g.shortName}</span>
                        </span>
                        {isActive && (
                          <Check className="h-4 w-4 shrink-0 text-[#00b869]" aria-hidden="true" />
                        )}
                      </Link>
                    );
                  })}
                </div>
              </nav>
            </aside>

            {/* Kolom Kanan: Checkout Wizard */}
            <div className="lg:col-span-8 min-w-0">
              <DynamicCheckoutWizard
                gameConfig={gameConfig}
                packages={packages && packages.length > 0 ? packages : defaultPackages}
                rekeningList={rekeningList}
                qrImageUrl={qrImageUrl}
                adminWhatsapp={adminWhatsapp}
                initialPackageId={initialPackageId}
              />
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
