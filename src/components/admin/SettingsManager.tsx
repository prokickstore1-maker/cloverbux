"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { PricingItem, RekeningItem } from "@/services/config";
import type { UniversalGamePackage } from "@/services/defaults";
import { saveSettingsAction } from "@/app/actions/settings";
import { Plus, Trash2, Save, Loader2, Gamepad2 } from "lucide-react";
import { toast } from "sonner";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";

interface Props {
  initialPricing: PricingItem[];
  initialPricingMlbb?: UniversalGamePackage[];
  initialPricingPubg?: UniversalGamePackage[];
  initialPricingFreefire?: UniversalGamePackage[];
  initialPricingFcmobile?: UniversalGamePackage[];
  initialRekening: RekeningItem[];
  initialBotToken: string;
  initialChatId: string;
  initialQrImageUrl?: string;
  initialAdminWhatsapp?: string;
  initialServiceHours?: string;
  initialTestimonials?: { name: string; quote: string; robux?: number }[];
  initialBannerImageUrl?: string;
}

export function SettingsManager({
  initialPricing,
  initialPricingMlbb = [],
  initialPricingPubg = [],
  initialPricingFreefire = [],
  initialPricingFcmobile = [],
  initialRekening,
  initialBotToken,
  initialChatId,
  initialQrImageUrl = "",
  initialAdminWhatsapp = "",
  initialServiceHours = "",
  initialTestimonials = [],
  initialBannerImageUrl = "",
}: Props) {
  const router = useRouter();
  const [activeGameTab, setActiveGameTab] = useState<"roblox" | "mlbb" | "pubg" | "freefire" | "fcmobile">("roblox");
  const [pricing, setPricing] = useState<PricingItem[]>(initialPricing ?? []);
  const [pricingMlbb, setPricingMlbb] = useState<UniversalGamePackage[]>(initialPricingMlbb ?? []);
  const [pricingPubg, setPricingPubg] = useState<UniversalGamePackage[]>(initialPricingPubg ?? []);
  const [pricingFreefire, setPricingFreefire] = useState<UniversalGamePackage[]>(initialPricingFreefire ?? []);
  const [pricingFcmobile, setPricingFcmobile] = useState<UniversalGamePackage[]>(initialPricingFcmobile ?? []);

  const [rekening, setRekening] = useState<RekeningItem[]>(initialRekening ?? []);
  const [botToken, setBotToken] = useState(String(initialBotToken ?? ""));
  const [chatId, setChatId] = useState(String(initialChatId ?? ""));
  const [qrImageUrl, setQrImageUrl] = useState(String(initialQrImageUrl ?? ""));
  const [adminWhatsapp, setAdminWhatsapp] = useState(String(initialAdminWhatsapp ?? ""));
  const [serviceHours, setServiceHours] = useState(String(initialServiceHours ?? ""));
  const [testimonials, setTestimonials] = useState(initialTestimonials ?? []);
  const [bannerImageUrl, setBannerImageUrl] = useState(String(initialBannerImageUrl ?? ""));
  const [saving, setSaving] = useState(false);
  const [uploadingQr, setUploadingQr] = useState(false);
  const [qrError, setQrError] = useState("");
  const [bannerError, setBannerError] = useState("");
  const [uploadingBanner, setUploadingBanner] = useState(false);

  const uploadImage = async (file: File, bucket?: string): Promise<string> => {
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      throw new Error("Format harus JPG, PNG, atau WEBP.");
    }
    if (file.size > 4 * 1024 * 1024) {
      throw new Error("Ukuran maksimal 4MB.");
    }
    const fd = new FormData();
    fd.append("file", file);
    if (bucket) fd.append("bucket", bucket);
    const res = await fetch("/api/upload", { method: "POST", body: fd });
    const data = await res.json();
    if (!res.ok || !data.success) throw new Error(data.error || "Gagal unggah.");
    return data.url as string;
  };

  const handleQrChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    setQrError("");
    setUploadingQr(true);
    try {
      setQrImageUrl(await uploadImage(file, "assets"));
      toast.success("Gambar QRIS diganti. Tekan Simpan untuk menerapkan.");
    } catch (err: any) {
      setQrError(err.message || "Gagal mengunggah gambar QRIS.");
    } finally {
      setUploadingQr(false);
    }
  };

  const handleBannerChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    setBannerError("");
    setUploadingBanner(true);
    try {
      setBannerImageUrl(await uploadImage(file, "assets"));
      toast.success("Banner diganti. Tekan Simpan untuk menerapkan.");
    } catch (err: any) {
      setBannerError(err.message || "Gagal mengunggah banner.");
    } finally {
      setUploadingBanner(false);
    }
  };

  const handlePriceChange = (index: number, price: number) => {
    const updated = [...pricing];
    updated[index].price = price;
    setPricing(updated);
  };

  const handleAddPricing = () => {
    setPricing([...pricing, { robux: 0, price: 0 }]);
    toast.info("Baris paket baru ditambahkan.");
  };

  const handleRemovePricing = (index: number) => {
    const target = pricing[index]?.robux || 0;
    setPricing(pricing.filter((_, i) => i !== index));
    toast.info(`Paket ${target} Robux dihapus.`);
  };

  const handleAddRekening = () => {
    setRekening([...rekening, { bank: "BANK BARU", nomor: "", atasNama: "" }]);
    toast.info("Baris rekening baru ditambahkan.");
  };

  const handleRemoveRekening = (index: number) => {
    const target = rekening[index]?.bank || "Rekening";
    setRekening(rekening.filter((_, i) => i !== index));
    toast.info(`${target} dihapus dari daftar.`);
  };

  const handleRekeningChange = (index: number, field: keyof RekeningItem, val: string) => {
    const updated = [...rekening];
    updated[index][field] = val;
    setRekening(updated);
  };

  const handleAddGamePackage = (game: "mlbb" | "pubg" | "freefire" | "fcmobile") => {
    const defaultNew: UniversalGamePackage = {
      id: `${game}-${Date.now()}`,
      name: game === "mlbb" ? "100 Diamonds" : game === "pubg" ? "100 UC" : game === "freefire" ? "100 Diamonds" : "100 FC Points",
      amount: 100,
      price: 20000,
    };
    if (game === "mlbb") setPricingMlbb([...pricingMlbb, defaultNew]);
    if (game === "pubg") setPricingPubg([...pricingPubg, defaultNew]);
    if (game === "freefire") setPricingFreefire([...pricingFreefire, defaultNew]);
    if (game === "fcmobile") setPricingFcmobile([...pricingFcmobile, defaultNew]);
    toast.info(`Paket baru ditambahkan untuk ${game.toUpperCase()}.`);
  };

  const handleRemoveGamePackage = (game: "mlbb" | "pubg" | "freefire" | "fcmobile", idx: number) => {
    if (game === "mlbb") setPricingMlbb(pricingMlbb.filter((_, i) => i !== idx));
    if (game === "pubg") setPricingPubg(pricingPubg.filter((_, i) => i !== idx));
    if (game === "freefire") setPricingFreefire(pricingFreefire.filter((_, i) => i !== idx));
    if (game === "fcmobile") setPricingFcmobile(pricingFcmobile.filter((_, i) => i !== idx));
    toast.info("Paket dihapus.");
  };

  const handleUpdateGamePackage = (
    game: "mlbb" | "pubg" | "freefire" | "fcmobile",
    idx: number,
    field: keyof UniversalGamePackage,
    val: any
  ) => {
    const updateList = (list: UniversalGamePackage[]) => {
      const next = [...list];
      next[idx] = { ...next[idx], [field]: val };
      return next;
    };
    if (game === "mlbb") setPricingMlbb(updateList(pricingMlbb));
    if (game === "pubg") setPricingPubg(updateList(pricingPubg));
    if (game === "freefire") setPricingFreefire(updateList(pricingFreefire));
    if (game === "fcmobile") setPricingFcmobile(updateList(pricingFcmobile));
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const cleanededTestimonials = testimonials
        .filter((t) => (t.name || "").trim() || (t.quote || "").trim())
        .map((t) => ({
          name: (t.name || "").trim(),
          quote: (t.quote || "").trim(),
          robux: t.robux && Number(t.robux) > 0 ? Number(t.robux) : undefined,
        }));

      const res = await saveSettingsAction({
        pricingJson: JSON.stringify(pricing),
        pricingMlbbJson: JSON.stringify(pricingMlbb),
        pricingPubgJson: JSON.stringify(pricingPubg),
        pricingFreefireJson: JSON.stringify(pricingFreefire),
        pricingFcmobileJson: JSON.stringify(pricingFcmobile),
        rekeningJson: JSON.stringify(rekening),
        telegramBotToken: String(botToken ?? "").trim(),
        telegramChatId: String(chatId ?? "").trim(),
        qrImageUrl: String(qrImageUrl ?? "").trim(),
        adminWhatsapp: String(adminWhatsapp ?? "").trim(),
        serviceHours: String(serviceHours ?? "").trim(),
        testimonialsJson: JSON.stringify(cleanededTestimonials),
        bannerImageUrl: String(bannerImageUrl ?? "").trim(),
      });

      if (!res.success) {
        toast.error(res.error || "Gagal menyimpan pengaturan.");
        return;
      }

      setTestimonials(cleanededTestimonials);
      toast.success("Pengaturan tersimpan.");
      router.refresh();
    } catch (err: any) {
      toast.error(err?.message || "Gagal menyimpan pengaturan.");
    } finally {
      setSaving(false);
    }
  };

  const gameTabs = [
    { id: "roblox", name: "Roblox", count: pricing.length },
    { id: "mlbb", name: "Mobile Legends", count: pricingMlbb.length },
    { id: "pubg", name: "PUBG Mobile", count: pricingPubg.length },
    { id: "freefire", name: "Free Fire", count: pricingFreefire.length },
    { id: "fcmobile", name: "FC Mobile", count: pricingFcmobile.length },
  ] as const;

  const currentUniversalPackages =
    activeGameTab === "mlbb" ? pricingMlbb :
    activeGameTab === "pubg" ? pricingPubg :
    activeGameTab === "freefire" ? pricingFreefire :
    activeGameTab === "fcmobile" ? pricingFcmobile : [];

  return (
    <div className="space-y-6">
      {/* Multi-Game Pricing Card */}
      <Card className="bg-[#111714] border-[#1e2a23]">
        <CardHeader className="pb-4 border-b border-[#1e2a23]">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <CardTitle className="text-base text-white flex items-center gap-2">
                <Gamepad2 className="h-5 w-5 text-[#00b869]" aria-hidden="true" />
                <span>Pengaturan Harga &amp; Paket Game</span>
              </CardTitle>
              <p className="text-sm text-[#9eb0a6] mt-0.5">
                Kelola paket item, nominal, dan harga jual untuk masing-masing game.
              </p>
            </div>
            {activeGameTab === "roblox" ? (
              <Button type="button" variant="outline" size="sm" onClick={handleAddPricing} className="min-h-11 self-start sm:self-auto shrink-0">
                <Plus className="h-4 w-4" aria-hidden="true" /> Tambah paket Robux
              </Button>
            ) : (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => handleAddGamePackage(activeGameTab as any)}
                className="min-h-11 self-start sm:self-auto shrink-0"
              >
                <Plus className="h-4 w-4" aria-hidden="true" /> Tambah paket {activeGameTab.toUpperCase()}
              </Button>
            )}
          </div>

          {/* Game Tab Nav */}
          <div className="flex flex-wrap gap-1.5 pt-3">
            {gameTabs.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveGameTab(tab.id)}
                className={cn(
                  "inline-flex min-h-11 items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors border",
                  activeGameTab === tab.id
                    ? "bg-[#00b869]/15 text-[#00cf76] border-[#00b869]/50"
                    : "bg-[#0a0e0c] text-[#9eb0a6] border-[#1e2a23] hover:bg-[#161e1a] hover:text-white"
                )}
              >
                <span>{tab.name}</span>
                <span className={cn(
                  "rounded-md px-1.5 py-0.5 font-mono text-[10px] font-bold tabular-nums",
                  activeGameTab === tab.id ? "bg-[#00b869]/20 text-[#00cf76]" : "bg-[#111714] text-[#9eb0a6]"
                )}>
                  {tab.count}
                </span>
              </button>
            ))}
          </div>
        </CardHeader>

        <CardContent className="pt-5">
          {/* Roblox Tab Content */}
          {activeGameTab === "roblox" && (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {pricing.map((p, idx) => (
                <div key={`${idx}-${p.robux}`} className="rounded-xl border border-[#1e2a23] bg-[#0a0e0c] p-3.5 space-y-3 transition-colors hover:border-[#00b869]/40">
                  <div className="flex items-center justify-between gap-2">
                    <label htmlFor={`robux-${idx}`} className="text-xs font-semibold uppercase tracking-wider text-[#9eb0a6]">
                      Jumlah Robux
                    </label>
                    <button
                      type="button"
                      aria-label={`Hapus paket ${p.robux} Robux`}
                      onClick={() => handleRemovePricing(idx)}
                      className="flex h-11 w-11 items-center justify-center rounded-xl text-[#9eb0a6] transition-colors hover:bg-rose-500/15 hover:text-rose-300"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                  <Input
                    id={`robux-${idx}`}
                    type="number"
                    min="1"
                    value={p.robux}
                    onChange={(e) => {
                      const updated = [...pricing];
                      updated[idx].robux = parseInt(e.target.value, 10) || 0;
                      setPricing(updated);
                    }}
                    className="bg-[#111714] text-white font-mono text-sm border-[#1e2a23]"
                  />
                  <div>
                    <label htmlFor={`price-${idx}`} className="block text-xs font-semibold uppercase tracking-wider text-[#9eb0a6] mb-1.5">
                      Harga (Rp)
                    </label>
                    <Input
                      id={`price-${idx}`}
                      type="number"
                      min="1"
                      value={p.price}
                      onChange={(e) => handlePriceChange(idx, parseInt(e.target.value, 10) || 0)}
                      className="bg-[#111714] text-white font-mono text-sm border-[#1e2a23]"
                    />
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Universal Games Tab Content (MLBB, PUBG, FF, FC Mobile) */}
          {activeGameTab !== "roblox" && (
            <div>
              {currentUniversalPackages.length === 0 ? (
                <div className="p-8 text-center text-[#9eb0a6] border border-dashed border-[#1e2a23] rounded-xl bg-[#0a0e0c]">
                  Belum ada paket untuk game ini. Klik tombol tambah di atas.
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {currentUniversalPackages.map((pkg, idx) => (
                    <div key={`${pkg.id || idx}`} className="rounded-xl border border-[#1e2a23] bg-[#0a0e0c] p-3.5 space-y-3 transition-colors hover:border-[#00b869]/40">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold font-mono uppercase tracking-wider text-[#00cf76]">
                          #{idx + 1} {activeGameTab.toUpperCase()}
                        </span>
                        <button
                          type="button"
                          aria-label={`Hapus paket ${pkg.name}`}
                          onClick={() => handleRemoveGamePackage(activeGameTab as any, idx)}
                          className="flex h-11 w-11 items-center justify-center rounded-xl text-[#9eb0a6] hover:bg-rose-500/15 hover:text-rose-300 transition-colors"
                        >
                          <Trash2 className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </div>

                      <div>
                        <label htmlFor={`pkg-name-${activeGameTab}-${idx}`} className="text-xs font-semibold text-[#9eb0a6] block mb-1">Nama Tampilan Paket</label>
                        <Input
                          id={`pkg-name-${activeGameTab}-${idx}`}
                          type="text"
                          value={pkg.name}
                          onChange={(e) => handleUpdateGamePackage(activeGameTab as any, idx, "name", e.target.value)}
                          placeholder="Contoh: 86 Diamonds / WDP"
                          className="bg-[#111714] text-white text-sm border-[#1e2a23]"
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label htmlFor={`pkg-amount-${activeGameTab}-${idx}`} className="text-xs font-semibold text-[#9eb0a6] block mb-1">Nominal Angka</label>
                          <Input
                            id={`pkg-amount-${activeGameTab}-${idx}`}
                            type="number"
                            min="1"
                            value={pkg.amount}
                            onChange={(e) => handleUpdateGamePackage(activeGameTab as any, idx, "amount", parseInt(e.target.value, 10) || 0)}
                            className="bg-[#111714] text-white text-sm font-mono border-[#1e2a23]"
                          />
                        </div>
                        <div>
                          <label htmlFor={`pkg-price-${activeGameTab}-${idx}`} className="text-xs font-semibold text-[#9eb0a6] block mb-1">Harga (Rp)</label>
                          <Input
                            id={`pkg-price-${activeGameTab}-${idx}`}
                            type="number"
                            min="1"
                            value={pkg.price}
                            onChange={(e) => handleUpdateGamePackage(activeGameTab as any, idx, "price", parseInt(e.target.value, 10) || 0)}
                            className="bg-[#111714] text-white text-sm font-mono border-[#1e2a23]"
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      <Card className="bg-[#111714] border-[#1e2a23]">
        <CardHeader className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#1e2a23]">
          <div>
            <CardTitle className="text-base text-white">Rekening tujuan transfer</CardTitle>
            <p className="text-sm text-[#9eb0a6]">Ditampilkan kepada pembeli.</p>
          </div>
          <Button type="button" variant="outline" size="sm" onClick={handleAddRekening} className="min-h-11 self-start sm:self-auto shrink-0">
            <Plus className="h-4 w-4" aria-hidden="true" /> Tambah rekening
          </Button>
        </CardHeader>
        <CardContent className="pt-5 space-y-3">
          {rekening.length === 0 ? (
            <p className="rounded-xl border border-dashed border-[#1e2a23] bg-[#0a0e0c] p-5 text-center text-sm text-[#9eb0a6]">
              Belum ada rekening tujuan transfer. Klik &apos;Tambah rekening&apos; di atas agar metode transfer tampil di halaman pembayaran.
            </p>
          ) : rekening.map((r, idx) => (
            <div key={idx} className="flex flex-col gap-2.5 rounded-xl border border-[#1e2a23] bg-[#0a0e0c] p-3 sm:flex-row sm:items-center">
              <Input
                type="text"
                aria-label="Nama bank atau e-wallet"
                placeholder="Nama bank / e-wallet"
                value={r.bank}
                onChange={(e) => handleRekeningChange(idx, "bank", e.target.value)}
                className="bg-[#111714] text-white text-sm border-[#1e2a23] sm:w-1/4"
              />
              <Input
                type="text"
                aria-label="Nomor rekening"
                placeholder="Nomor rekening / HP"
                value={r.nomor}
                onChange={(e) => handleRekeningChange(idx, "nomor", e.target.value)}
                className="bg-[#111714] text-white font-mono text-sm border-[#1e2a23] sm:w-2/4"
              />
              <Input
                type="text"
                aria-label="Atas nama"
                placeholder="Atas nama"
                value={r.atasNama}
                onChange={(e) => handleRekeningChange(idx, "atasNama", e.target.value)}
                className="bg-[#111714] text-white text-sm border-[#1e2a23] sm:w-1/4"
              />
              <button
                type="button"
                aria-label="Hapus rekening"
                onClick={() => handleRemoveRekening(idx)}
                className="flex h-11 items-center justify-center gap-1.5 rounded-xl border border-dashed border-[#1e2a23] text-xs text-[#9eb0a6] transition-colors hover:border-rose-500/50 hover:bg-rose-500/15 hover:text-rose-300 sm:w-11 sm:shrink-0 sm:border-none"
              >
                <Trash2 className="h-4 w-4" aria-hidden="true" />
                <span className="sm:hidden font-medium">Hapus rekening</span>
              </button>
            </div>
          ))}
        </CardContent>
      </Card>

      <Card className="bg-[#111714] border-[#1e2a23]">
        <CardHeader className="pb-4 border-b border-[#1e2a23]">
          <CardTitle className="text-base text-white">Notifikasi Telegram admin</CardTitle>
          <p className="text-sm text-[#9eb0a6]">
            Pesanan baru beserta screenshot bukti transfer dikirim otomatis ke chat ini.
          </p>
        </CardHeader>
        <CardContent className="pt-5 max-w-2xl space-y-4">
          <div>
            <label htmlFor="bot-token" className="block text-sm font-semibold text-[#e6eee9]">Telegram bot token</label>
            <Input
              id="bot-token"
              type="text"
              value={botToken}
              onChange={(e) => setBotToken(e.target.value)}
              placeholder="7123456789:AAHk..."
              className="mt-1.5 font-mono bg-[#0a0e0c] border-[#1e2a23]"
            />
          </div>
          <div>
            <label htmlFor="chat-id" className="block text-sm font-semibold text-[#e6eee9]">Admin chat ID / group chat ID</label>
            <Input
              id="chat-id"
              type="text"
              value={chatId}
              onChange={(e) => setChatId(e.target.value)}
              placeholder="-100123456789 atau 123456789"
              className="mt-1.5 font-mono bg-[#0a0e0c] border-[#1e2a23]"
            />
          </div>
        </CardContent>
      </Card>

      <Card className="bg-[#111714] border-[#1e2a23]">
        <CardHeader className="pb-4 border-b border-[#1e2a23]">
          <CardTitle className="text-base text-white">Banner homepage</CardTitle>
          <p className="text-sm text-[#9eb0a6]">Opsional. Banner tampil di atas judul homepage dan mengarah ke halaman pemesanan.</p>
        </CardHeader>
        <CardContent className="pt-5 space-y-3">
          {bannerImageUrl ? (
            <img src={bannerImageUrl} alt="Preview banner homepage" width={800} height={208} className="max-h-52 w-full rounded-xl border border-[#1e2a23] object-cover" />
          ) : (
            <div className="flex h-28 items-center justify-center rounded-xl border border-dashed border-[#1e2a23] bg-[#0a0e0c] text-sm text-[#9eb0a6]">
              Belum ada banner. Homepage memakai tampilan standar.
            </div>
          )}
          <div className="flex flex-wrap items-center gap-3">
            <label
              htmlFor="home-banner"
              className={`${buttonVariants({ variant: "outline", size: "sm" })} min-h-11 ${uploadingBanner ? "pointer-events-none opacity-50" : ""}`}
            >
              {uploadingBanner ? <><Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> Mengunggah</> : bannerImageUrl ? "Ganti banner" : "Unggah banner"}
            </label>
            <input id="home-banner" type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" onChange={handleBannerChange} />
            <span className="text-xs text-[#9eb0a6]">JPG, PNG, WEBP · maks. 4MB · disarankan landscape</span>
            {bannerImageUrl && (
              <button type="button" className="text-sm text-rose-300 underline underline-offset-4 hover:text-rose-200" onClick={() => setBannerImageUrl("")}>
                Hapus banner
              </button>
            )}
          </div>
          {bannerError && <p className="text-sm text-rose-300" role="alert">{bannerError}</p>}
        </CardContent>
      </Card>

      <Card className="bg-[#111714] border-[#1e2a23]">
        <CardHeader className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#1e2a23]">
          <div>
            <CardTitle className="text-base text-white">Testimoni pelanggan</CardTitle>
            <p className="text-sm text-[#9eb0a6]">Hanya tampilkan ulasan nyata dengan izin pelanggan.</p>
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setTestimonials([...testimonials, { name: "", quote: "" }])}
            className="min-h-11 self-start sm:self-auto shrink-0"
          >
            <Plus className="h-4 w-4" aria-hidden="true" /> Tambah ulasan
          </Button>
        </CardHeader>
        <CardContent className="pt-5 space-y-3">
          {testimonials.length === 0 ? (
            <p className="rounded-xl border border-dashed border-[#1e2a23] bg-[#0a0e0c] p-4 text-sm text-[#9eb0a6]">
              Belum ada testimoni. Bagian ini tidak ditampilkan di homepage sampai admin menambahkan ulasan.
            </p>
          ) : testimonials.map((item, idx) => (
            <div key={idx} className="flex flex-col gap-2.5 rounded-xl border border-[#1e2a23] bg-[#0a0e0c] p-3 sm:grid sm:grid-cols-[1fr_2fr_130px_auto] sm:items-center">
              <Input
                aria-label="Nama pelanggan"
                placeholder="Nama (dengan izin)"
                value={item.name}
                onChange={(e) => {
                  const next = [...testimonials];
                  next[idx] = { ...next[idx], name: e.target.value };
                  setTestimonials(next);
                }}
                className="bg-[#111714] text-white text-sm border-[#1e2a23]"
              />
              <Input
                aria-label="Isi ulasan"
                placeholder="Ulasan pelanggan"
                value={item.quote}
                onChange={(e) => {
                  const next = [...testimonials];
                  next[idx] = { ...next[idx], quote: e.target.value };
                  setTestimonials(next);
                }}
                className="bg-[#111714] text-white text-sm border-[#1e2a23]"
              />
              <Input
                aria-label="Jumlah Robux (opsional)"
                type="number"
                min="0"
                placeholder="Robux opsional"
                value={item.robux ?? ""}
                onChange={(e) => {
                  const next = [...testimonials];
                  next[idx] = { ...next[idx], robux: parseInt(e.target.value, 10) || undefined };
                  setTestimonials(next);
                }}
                className="bg-[#111714] text-white text-sm font-mono border-[#1e2a23]"
              />
              <button
                type="button"
                aria-label="Hapus testimoni"
                onClick={() => setTestimonials(testimonials.filter((_, i) => i !== idx))}
                className="flex h-11 items-center justify-center gap-1.5 rounded-xl border border-dashed border-[#1e2a23] text-xs text-[#9eb0a6] transition-colors hover:border-rose-500/50 hover:bg-rose-500/15 hover:text-rose-300 sm:w-11 sm:shrink-0 sm:border-none"
              >
                <Trash2 className="h-4 w-4" aria-hidden="true" />
                <span className="sm:hidden font-medium">Hapus ulasan</span>
              </button>
            </div>
          ))}
        </CardContent>
      </Card>

      <Card className="bg-[#111714] border-[#1e2a23]">
        <CardHeader className="pb-4 border-b border-[#1e2a23]">
          <CardTitle className="text-base text-white">QRIS dan WhatsApp toko</CardTitle>
          <p className="text-sm text-[#9eb0a6]">
            Gambar QRIS tampil di halaman pembayaran. Nomor WhatsApp dipakai semua tombol “Hubungi admin”.
          </p>
        </CardHeader>
        <CardContent className="pt-5 space-y-5">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
            <div className="shrink-0">
              {qrImageUrl ? (
                <img src={qrImageUrl} alt="QRIS toko" width={160} height={160} className="h-40 w-40 rounded-xl border border-[#1e2a23] object-contain bg-white p-2" />
              ) : (
                <div className="flex h-40 w-40 items-center justify-center rounded-xl border border-dashed border-[#1e2a23] bg-[#0a0e0c] text-center text-sm text-[#9eb0a6] p-3">
                  Belum ada gambar QRIS
                </div>
              )}
            </div>
            <div className="space-y-2">
              <label
                htmlFor="qr-image"
                className={`${buttonVariants({ variant: "outline", size: "sm" })} min-h-11 ${uploadingQr ? "pointer-events-none opacity-50" : ""}`}
              >
                {uploadingQr ? <><Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> Mengunggah</> : qrImageUrl ? "Ganti gambar QRIS" : "Unggah gambar QRIS"}
              </label>
              <input
                id="qr-image"
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="sr-only"
                onChange={handleQrChange}
              />
              <p className="text-xs text-[#9eb0a6]">JPG, PNG, atau WEBP, maksimal 4MB.</p>
              {qrError && <p className="text-sm text-rose-300" role="alert">{qrError}</p>}
              {qrImageUrl && (
                <button
                  type="button"
                  className="block text-sm text-rose-300 underline underline-offset-4 hover:text-rose-200"
                  onClick={() => setQrImageUrl("")}
                >
                  Hapus gambar QRIS
                </button>
              )}
            </div>
          </div>

          <div className="max-w-sm">
            <label htmlFor="admin-wa" className="block text-sm font-semibold text-[#e6eee9]">Nomor WhatsApp admin</label>
            <Input
              id="admin-wa"
              type="tel"
              value={adminWhatsapp}
              onChange={(e) => setAdminWhatsapp(e.target.value)}
              placeholder="628xxxxxxxxxx"
              className="mt-1.5 font-mono bg-[#0a0e0c] border-[#1e2a23]"
            />
            <p className="mt-1 text-xs text-[#9eb0a6]">
              Pakai format 62… Jika dikosongkan, tombol WhatsApp disembunyikan.
            </p>
          </div>

          <div className="max-w-sm">
            <label htmlFor="service-hours" className="block text-sm font-semibold text-[#e6eee9]">Jam layanan</label>
            <Input
              id="service-hours"
              type="text"
              value={serviceHours}
              onChange={(e) => setServiceHours(e.target.value)}
              placeholder="09.00–22.00 WIB"
              className="mt-1.5 bg-[#0a0e0c] border-[#1e2a23]"
            />
            <p className="mt-1 text-xs text-[#9eb0a6]">
              Ditampilkan pada bagian &quot;Jaminan Keamanan &amp; Layanan&quot;.
            </p>
          </div>
        </CardContent>
      </Card>

      <div className="sticky bottom-4 z-30 flex items-center justify-between gap-3 rounded-2xl border border-[#1e2a23] bg-[#111714] px-4 py-3 shadow-lg shadow-black/40">
        <p className="hidden sm:block text-xs text-[#9eb0a6]">
          Pastikan menekan simpan setelah mengubah harga, rekening, banner, atau QRIS.
        </p>
        <Button
          type="button"
          disabled={saving}
          onClick={handleSave}
          size="lg"
          className="w-full sm:w-auto bg-[#00b869] hover:bg-[#00cf76] text-[#05120b] font-bold gap-2"
        >
          {saving ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <Save className="h-4 w-4" aria-hidden="true" />}
          Simpan pengaturan
        </Button>
      </div>
    </div>
  );
}
