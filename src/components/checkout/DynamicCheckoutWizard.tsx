"use client";

import { useState, useEffect } from "react";
import { formatRupiah, cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Step3Payment } from "./Step3Payment";
import { Step4UploadProof } from "./Step4UploadProof";
import { Step5Success } from "./Step5Success";
import { createOrderAction, submitPaymentProofAction } from "@/app/actions/order";
import { Check, ArrowLeft, Loader2, Info, AlertCircle, RefreshCw } from "lucide-react";
import type { GameConfig } from "@/lib/games";

interface DynamicCheckoutWizardProps {
  gameConfig: GameConfig;
  packages?: Array<{ id: string; name: string; price: number; amount?: number; popular?: boolean }>;
  rekeningList: Array<{ bank: string; nomor: string; atasNama: string }>;
  qrImageUrl?: string;
  adminWhatsapp?: string;
  initialPackageId?: string;
  defaultPackages?: Array<{ id: string; name: string; price: number; amount?: number; popular?: boolean }>;
}

export function DynamicCheckoutWizard({
  gameConfig,
  packages,
  rekeningList,
  qrImageUrl,
  adminWhatsapp,
  initialPackageId,
  defaultPackages,
}: DynamicCheckoutWizardProps) {
  const [step, setStep] = useState<1 | 2 | 3 | 4 | 5>(1);

  const availablePackages =
    packages && packages.length > 0
      ? packages
      : defaultPackages && defaultPackages.length > 0
      ? defaultPackages
      : [];

  const initialPkg = initialPackageId
    ? availablePackages.find((p) => p.id === initialPackageId) || availablePackages[0]
    : availablePackages[0];

  const [selectedPackage, setSelectedPackage] = useState(
    initialPkg || { id: "", name: "", price: 0, amount: 0 }
  );

  // Form inputs state
  const [formData, setFormData] = useState({
    name: "",
    whatsapp: "",
    gameUserId: "",
    gameZoneId: "",
  });

  // Account validation state
  const [validation, setValidation] = useState<{
    state: "idle" | "loading" | "valid" | "not_found" | "format_only" | "unavailable";
    nickname?: string;
    username?: string;
    region?: string;
    avatarUrl?: string;
    message?: string;
    source?: "official" | "community" | "format";
  }>({ state: "idle" });
  const [retryKey, setRetryKey] = useState(0);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Created order data
  const [createdOrder, setCreatedOrder] = useState<any>(null);
  const [proofToken, setProofToken] = useState("");

  useEffect(() => {
    if (initialPackageId) return;
    const pkgFromUrl = new URLSearchParams(window.location.search).get("package")?.trim();
    if (!pkgFromUrl) return;
    const matched = availablePackages.find((p) => p.id === pkgFromUrl);
    if (matched) {
      setSelectedPackage(matched);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Auto-validation effect with 700ms debounce
  useEffect(() => {
    if (step !== 2) return;

    const uid = formData.gameUserId.trim();
    const zone = formData.gameZoneId.trim();

    // Cek batas minimal karakter sebelum panggil API
    let meetsMin = false;
    if (gameConfig.id === "roblox") {
      meetsMin = uid.length >= 3;
    } else if (gameConfig.id === "mlbb") {
      meetsMin = uid.length >= 5 && zone.length >= 3;
    } else {
      meetsMin = uid.length >= 5;
    }

    if (!meetsMin) {
      setValidation({ state: "idle" });
      return;
    }

    setValidation({ state: "loading" });
    const controller = new AbortController();

    const timer = setTimeout(async () => {
      try {
        const res = await fetch("/api/game/validate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            game: gameConfig.id,
            userId: uid,
            zoneId: zone || undefined,
          }),
          signal: controller.signal,
        });

        const data = await res.json();
        setValidation({
          state: data.status || "unavailable",
          nickname: data.nickname,
          username: data.username,
          region: data.region,
          avatarUrl: data.avatarUrl,
          message: data.message,
          source: data.source,
        });
      } catch (err: any) {
        if (err.name === "AbortError") return;
        setValidation({
          state: "unavailable",
          message: "Server verifikasi sedang tidak merespons.",
          source: gameConfig.id === "roblox" ? "official" : "community",
        });
      }
    }, 700);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [step, formData.gameUserId, formData.gameZoneId, gameConfig.id, retryKey]);

  const steps = [
    `Pilih ${gameConfig.shortName}`,
    "Data Akun",
    "Bayar",
    "Upload Bukti",
    "Selesai",
  ];

  const handleCreateOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!selectedPackage.id || selectedPackage.price <= 0) {
      setError("Silakan pilih paket item terlebih dahulu.");
      return;
    }

    if (!formData.name.trim() || !formData.whatsapp.trim()) {
      setError("Nama pemesan dan Nomor WhatsApp wajib diisi.");
      return;
    }

    if (!formData.gameUserId.trim()) {
      setError(`${gameConfig.fields[0]?.label || "ID Akun"} wajib diisi.`);
      return;
    }

    // Aturan non-blocking checkout:
    // Hanya blokir submit bila gameConfig.id === "roblox" && validation.state === "not_found" && validation.source === "official"
    if (
      gameConfig.id === "roblox" &&
      validation.state === "not_found" &&
      validation.source === "official"
    ) {
      setError("Username Roblox tidak ditemukan. Periksa kembali username akun Anda.");
      return;
    }

    setSubmitting(true);

    try {
      const res = await createOrderAction({
        game: gameConfig.id,
        packageId: selectedPackage.id,
        itemName: selectedPackage.name,
        robuxAmount: selectedPackage.amount || 0,
        price: selectedPackage.price,
        gameUserId: formData.gameUserId.trim(),
        gameZoneId: formData.gameZoneId ? formData.gameZoneId.trim() : undefined,
        name: formData.name.trim(),
        whatsapp: formData.whatsapp.trim(),
      });

      if (!res.success) {
        setError(res.error || "Gagal membuat pesanan.");
        return;
      }

      setCreatedOrder(res.order);
      setProofToken(res.proofToken);
      setStep(3);
    } catch (err: any) {
      setError(`Terjadi kesalahan sistem: ${err?.message || "Coba lagi nanti."}`);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Card className="w-full max-w-full min-w-0 rounded-2xl p-4 sm:p-7 bg-[#111714] text-white border border-[#1e2a23] overflow-hidden">
      {/* Progress Steps Header */}
      <div className="mb-5 sm:mb-8">
        <ol className="grid grid-cols-5 gap-1 sm:gap-3" aria-label="Progres pemesanan">
          {steps.map((label, index) => {
            const isCompletedOrActive = step >= index + 1;
            const isCurrent = step === index + 1;
            return (
              <li key={label} className="flex flex-col items-center gap-1">
                <span
                  className={cn(
                    "flex h-7 w-7 sm:h-8 sm:w-8 items-center justify-center rounded-xl text-[11px] sm:text-xs font-mono font-bold transition-colors duration-200",
                    isCompletedOrActive
                      ? "bg-[#00b869] text-[#05120b]"
                      : "border border-[#1e2a23] bg-[#0a0e0c] text-[#859a8e]"
                  )}
                >
                  {index + 1}
                </span>
                <span
                  className={cn(
                    "w-full truncate text-center text-[10px] sm:text-xs",
                    isCurrent ? "font-bold text-white" : isCompletedOrActive ? "text-[#e6eee9]" : "text-[#859a8e]"
                  )}
                >
                  {label}
                </span>
              </li>
            );
          })}
        </ol>
        <div
          className="mt-3 h-1.5 overflow-hidden rounded-full bg-[#0a0e0c] border border-[#1e2a23]"
          role="progressbar"
          aria-valuemin={1}
          aria-valuemax={5}
          aria-valuenow={step}
        >
          <div
            className="h-full bg-[#00b869] transition-all duration-300 ease-out"
            style={{ width: `${(step / 5) * 100}%` }}
          />
        </div>
      </div>

      {step === 1 && (
        <div>
          <div className="flex items-center justify-between gap-2 mb-1">
            <h2 className="text-base sm:text-lg font-bold text-white font-heading">
              1. Pilih Paket {gameConfig.currencyName}
            </h2>
            <Badge variant="outline" className="text-[10px] sm:text-xs border-[#1e2a23] bg-[#0a0e0c] text-[#00cf76] px-2.5 py-0.5">
              {gameConfig.name}
            </Badge>
          </div>
          <p className="text-xs sm:text-sm text-[#9eb0a6]">
            Pilih denominasi item yang ingin Anda kirimkan ke akun game.
          </p>

          {availablePackages.length === 0 ? (
            <div className="mt-4 rounded-2xl border border-dashed border-[#1e2a23] bg-[#0a0e0c] p-8 text-center">
              <p className="text-sm font-semibold text-[#e6eee9]">
                Belum ada paket aktif untuk {gameConfig.name}.
              </p>
              <p className="mt-1 text-xs text-[#9eb0a6]">
                Pilih game lain di panel samping atau hubungi admin.
              </p>
            </div>
          ) : (
            <div className="mt-4 grid grid-cols-2 gap-2.5 sm:gap-3 sm:grid-cols-3">
              {availablePackages.map((item) => {
                const isSelected = selectedPackage.id === item.id;
                return (
                  <button
                    type="button"
                    key={item.id}
                    onClick={() => setSelectedPackage(item)}
                    aria-pressed={isSelected}
                    className={cn(
                      "relative rounded-xl p-3 sm:p-3.5 text-left transition-colors duration-150 cursor-pointer flex flex-col justify-between border min-w-0 overflow-hidden",
                      isSelected
                        ? "border-[#00b869] bg-[#00b869]/10 text-white ring-1 ring-[#00b869]/40"
                        : "border-[#1e2a23] bg-[#0a0e0c] text-[#e6eee9] hover:border-[#00b869]/50 hover:bg-[#161e1a]"
                    )}
                  >
                    <div className="flex items-start justify-between gap-1.5 w-full">
                      <div className="flex flex-wrap items-center gap-1.5 min-w-0">
                        <span className={cn("text-[10px] sm:text-[11px] font-semibold uppercase tracking-wider", isSelected ? "text-[#00cf76]" : "text-[#9eb0a6]")}>
                          {gameConfig.shortName}
                        </span>
                        {item.popular && (
                          <span className="rounded-md bg-[#00b869]/15 border border-[#00b869]/35 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wide text-[#00cf76]">
                            Populer
                          </span>
                        )}
                      </div>
                      <span
                        aria-hidden="true"
                        className={cn(
                          "flex h-5 w-5 items-center justify-center rounded-md border transition-colors shrink-0",
                          isSelected
                            ? "border-[#00b869] bg-[#00b869] text-[#05120b]"
                            : "border-[#2a3931] bg-[#111714] text-transparent"
                        )}
                      >
                        <Check className="h-3 w-3" strokeWidth={3} />
                      </span>
                    </div>

                    <div className="mt-2 text-sm sm:text-base font-bold tracking-tight line-clamp-2 text-white">
                      {item.name}
                    </div>

                    <div className={cn("mt-1.5 text-xs sm:text-sm font-bold tabular-nums", isSelected ? "text-[#00cf76]" : "text-[#34d399]")}>
                      {formatRupiah(item.price)}
                    </div>
                  </button>
                );
              })}
            </div>
          )}

          <div className="mt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-[#1e2a23] bg-[#0a0e0c] p-3.5 sm:p-4">
            <div className="flex items-center justify-between sm:justify-start sm:gap-2.5">
              <span className="text-xs sm:text-sm text-[#9eb0a6]">Total:</span>
              <span className="font-extrabold text-[#00cf76] text-base sm:text-lg tabular-nums">
                {selectedPackage.price ? formatRupiah(selectedPackage.price) : "Pilih paket"}
              </span>
            </div>
            <Button
              type="button"
              disabled={!selectedPackage || !selectedPackage.price}
              onClick={() => setStep(2)}
              className="w-full sm:w-auto h-11 px-6 bg-[#00b869] hover:bg-[#00cf76] text-[#05120b] font-bold text-sm"
            >
              Lanjut ke Data Akun
            </Button>
          </div>
        </div>
      )}

      {step === 2 && (
        <form onSubmit={handleCreateOrder}>
          <div className="flex items-center justify-between gap-3 mb-1">
            <h2 className="text-base sm:text-lg font-bold text-white font-heading">
              2. Masukkan Data Akun {gameConfig.shortName}
            </h2>
            <span className="text-xs text-[#9eb0a6] font-mono">2 / 5</span>
          </div>
          <p className="text-sm text-[#9eb0a6]">
            Isi identitas akun game tempat item akan dikirimkan. Kami tidak pernah meminta password.
          </p>

          {/* Guide Banner */}
          <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-[#1e2a23] bg-[#0a0e0c] p-3.5 text-xs text-[#e6eee9]">
            <Info className="h-4 w-4 shrink-0 text-[#00b869] mt-0.5" aria-hidden="true" />
            <span>{gameConfig.idGuide}</span>
          </div>

          {error && (
            <p className="mt-4 rounded-xl border border-rose-500/35 bg-rose-500/10 px-3.5 py-2.5 text-sm text-rose-300" role="alert">
              {error}
            </p>
          )}

          <div className="mt-5 space-y-4">
            {/* Game Specific Fields */}
            {gameConfig.fields.length === 2 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {gameConfig.fields.map((field) => (
                  <div key={field.key}>
                    <label htmlFor={field.key} className="block text-sm font-medium text-zinc-200">
                      {field.label} <span className="text-[#00b869]">*</span>
                    </label>
                    <Input
                      id={field.key}
                      type={field.type || "text"}
                      required={field.required}
                      value={field.key === "gameZoneId" ? formData.gameZoneId : formData.gameUserId}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          [field.key === "gameZoneId" ? "gameZoneId" : "gameUserId"]: e.target.value,
                        }))
                      }
                      placeholder={field.placeholder}
                      className="mt-1.5 bg-[#0a0e0c] border-[#1e2a23] text-white placeholder:text-[#859a8e] focus-visible:ring-[#00b869] focus-visible:border-[#00b869]"
                    />
                    {field.helperText && (
                      <p className="mt-1 text-xs text-[#9eb0a6]">{field.helperText}</p>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              gameConfig.fields.map((field) => (
                <div key={field.key}>
                  <label htmlFor={field.key} className="block text-sm font-medium text-zinc-200">
                    {field.label} <span className="text-[#00b869]">*</span>
                  </label>
                  <Input
                    id={field.key}
                    type={field.type || "text"}
                    required={field.required}
                    value={field.key === "gameZoneId" ? formData.gameZoneId : formData.gameUserId}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        [field.key === "gameZoneId" ? "gameZoneId" : "gameUserId"]: e.target.value,
                      }))
                    }
                    placeholder={field.placeholder}
                    className="mt-1.5 bg-[#0a0e0c] border-[#1e2a23] text-white placeholder:text-[#859a8e] focus-visible:ring-[#00b869] focus-visible:border-[#00b869]"
                  />
                  {field.helperText && (
                    <p className="mt-1 text-xs text-[#9eb0a6]">{field.helperText}</p>
                  )}
                </div>
              ))
            )}

            {/* Account Validation Status Banner */}
            {validation.state === "loading" && (
              <div className="flex items-center gap-2 rounded-xl border border-[#1e2a23] bg-[#0a0e0c] p-3 text-xs text-[#e6eee9]">
                <Loader2 className="h-4 w-4 animate-spin text-[#00b869] shrink-0" aria-hidden="true" />
                <span>Memeriksa data akun...</span>
              </div>
            )}

            {validation.state === "valid" && (
              <div className="flex items-center justify-between gap-3 rounded-xl border border-[#00b869]/40 bg-[#00b869]/10 p-3 text-xs text-emerald-200">
                <div className="flex items-center gap-2.5 min-w-0">
                  {validation.avatarUrl ? (
                    <img
                      src={validation.avatarUrl}
                      alt={validation.nickname || "Avatar"}
                      width={36}
                      height={36}
                      className="h-9 w-9 rounded-full border border-[#00b869]/50 bg-[#111714] object-cover shrink-0"
                    />
                  ) : (
                    <div className="flex h-7 w-7 items-center justify-center rounded-full bg-[#00b869]/20 text-[#00cf76] shrink-0">
                      <Check className="h-4 w-4 stroke-[3]" aria-hidden="true" />
                    </div>
                  )}
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="font-bold text-white truncate text-sm">
                        {validation.nickname}
                      </span>
                      {validation.username && validation.username !== validation.nickname && (
                        <span className="text-[11px] text-[#9eb0a6] font-mono">
                          (@{validation.username})
                        </span>
                      )}
                      {validation.region && (
                        <span className="rounded-md bg-[#00b869]/20 px-1.5 py-0.5 text-[10px] text-[#34d399] font-semibold uppercase">
                          dari {validation.region}
                        </span>
                      )}
                    </div>
                    <span className="text-[11px] text-[#34d399] flex items-center gap-1 mt-0.5">
                      <Check className="h-3 w-3" aria-hidden="true" /> Akun terverifikasi
                    </span>
                  </div>
                </div>
              </div>
            )}

            {validation.state === "not_found" && (
              <div className="flex items-center justify-between gap-2 rounded-xl border border-rose-500/35 bg-rose-500/10 p-3 text-xs text-rose-300">
                <div className="flex items-center gap-2 min-w-0">
                  <AlertCircle className="h-4 w-4 text-rose-400 shrink-0" aria-hidden="true" />
                  <span className="truncate">{validation.message || "Akun tidak ditemukan. Periksa kembali ID Anda."}</span>
                </div>
                {validation.source !== "official" && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => setRetryKey((k) => k + 1)}
                    className="h-8 px-2.5 text-xs text-rose-200 hover:text-white hover:bg-rose-500/20 shrink-0"
                  >
                    <RefreshCw className="h-3 w-3 mr-1" aria-hidden="true" />
                    Cek ulang
                  </Button>
                )}
              </div>
            )}

            {validation.state === "unavailable" && (
              <div className="flex items-center justify-between gap-2 rounded-xl border border-amber-500/35 bg-amber-500/10 p-3 text-xs text-amber-200">
                <div className="flex items-center gap-2 min-w-0">
                  <Info className="h-4 w-4 text-amber-400 shrink-0" aria-hidden="true" />
                  <span className="truncate">{validation.message || "Server verifikasi sedang tidak merespons. Anda tetap dapat melanjutkan order."}</span>
                </div>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => setRetryKey((k) => k + 1)}
                  className="h-8 px-2.5 text-xs text-amber-200 hover:text-white hover:bg-amber-500/20 shrink-0"
                >
                  <RefreshCw className="h-3 w-3 mr-1" aria-hidden="true" />
                  Cek ulang
                </Button>
              </div>
            )}

            {validation.state === "format_only" && (
              <div className="flex items-center gap-2 rounded-xl border border-[#1e2a23] bg-[#0a0e0c] p-2.5 text-xs text-[#e6eee9]">
                <Check className="h-3.5 w-3.5 text-[#00b869] shrink-0" aria-hidden="true" />
                <span>{validation.message || "Format ID valid."}</span>
              </div>
            )}

            {/* Buyer Contact Fields */}
            <div>
              <label htmlFor="buyerName" className="block text-sm font-medium text-[#e6eee9]">
                Nama Pemesan <span className="text-[#00b869]">*</span>
              </label>
              <Input
                id="buyerName"
                type="text"
                required
                value={formData.name}
                onChange={(e) => setFormData((prev) => ({ ...prev, name: e.target.value }))}
                placeholder="Masukkan nama lengkap Anda"
                className="mt-1.5 bg-[#0a0e0c] border-[#1e2a23] text-white placeholder:text-[#859a8e] focus-visible:ring-[#00b869] focus-visible:border-[#00b869]"
              />
            </div>

            <div>
              <label htmlFor="waNumber" className="block text-sm font-medium text-[#e6eee9]">
                Nomor WhatsApp Aktif <span className="text-[#00b869]">*</span>
              </label>
              <Input
                id="waNumber"
                type="tel"
                required
                value={formData.whatsapp}
                onChange={(e) => setFormData((prev) => ({ ...prev, whatsapp: e.target.value }))}
                placeholder="08xxxxxxxxxx"
                className="mt-1.5 bg-[#0a0e0c] border-[#1e2a23] text-white placeholder:text-[#859a8e] focus-visible:ring-[#00b869] focus-visible:border-[#00b869]"
              />
              <p className="mt-1 text-xs text-[#9eb0a6]">
                Digunakan untuk notifikasi status pesanan atau jika ada kendala akun.
              </p>
            </div>
          </div>

          {/* Selected Summary Card */}
          <div className="mt-6 rounded-xl border border-[#1e2a23] bg-[#0a0e0c] p-3.5 flex items-center justify-between text-sm">
            <div>
              <span className="text-xs text-[#9eb0a6] block">Paket Terpilih:</span>
              <span className="font-semibold text-white">{selectedPackage.name}</span>
            </div>
            <div className="text-right">
              <span className="text-xs text-[#9eb0a6] block">Harga:</span>
              <span className="font-bold text-[#00cf76] tabular-nums">{formatRupiah(selectedPackage.price)}</span>
            </div>
          </div>

          <div className="mt-6 flex items-center justify-between gap-3">
            <Button
              type="button"
              variant="outline"
              onClick={() => setStep(1)}
              disabled={submitting}
              className="border-[#1e2a23] bg-[#0a0e0c] text-[#e6eee9] hover:bg-[#161e1a] hover:text-white"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Ganti Paket
            </Button>
            <Button
              type="submit"
              disabled={submitting}
              className="bg-[#00b869] hover:bg-[#00cf76] text-[#05120b] font-bold h-11 px-5"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" /> Memproses...
                </>
              ) : (
                "Lanjut ke Pembayaran"
              )}
            </Button>
          </div>
        </form>
      )}

      {step === 3 && createdOrder && (
        <Step3Payment
          order={createdOrder}
          rekeningList={rekeningList}
          qrImageUrl={qrImageUrl}
          onNext={() => setStep(4)}
        />
      )}

      {step === 4 && createdOrder && (
        <Step4UploadProof
          orderId={createdOrder.orderId}
          proofToken={proofToken}
          onSubmitProof={async (orderId, _proofUrl, token) => {
            const res = await submitPaymentProofAction(orderId, token || proofToken);
            return { ok: res.success, error: res.error };
          }}
          onSuccess={() => setStep(5)}
        />
      )}

      {step === 5 && createdOrder && (
        <Step5Success order={createdOrder} adminWhatsapp={adminWhatsapp} />
      )}
    </Card>
  );
}
