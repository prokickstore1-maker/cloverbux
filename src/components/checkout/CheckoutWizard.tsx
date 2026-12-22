"use client";

import { useState } from "react";
import type { PricingItem, RekeningItem } from "@/services/config";
import { createOrderAction, submitPaymentProofAction } from "@/app/actions/order";
import { Step1Nominal } from "./Step1Nominal";
import { Step2UserData } from "./Step2UserData";
import { Step3Payment } from "./Step3Payment";
import { Step4UploadProof } from "./Step4UploadProof";
import { Step5Success } from "./Step5Success";
import { Card } from "@/components/ui/card";

interface CheckoutWizardProps {
  initialRobux?: number;
  pricing: PricingItem[];
  rekeningList: RekeningItem[];
  qrImageUrl?: string;
  adminWhatsapp?: string;
}

const steps = ["Nominal", "Akun", "Transfer", "Bukti", "Selesai"];

export function CheckoutWizard({ initialRobux, pricing, rekeningList, qrImageUrl, adminWhatsapp }: CheckoutWizardProps) {
  const [step, setStep] = useState(1);
  const [selectedRobux, setSelectedRobux] = useState<number | null>(
    initialRobux ?? pricing[0]?.robux ?? null,
  );
  const [selectedPrice, setSelectedPrice] = useState<number>(
    pricing.find((p) => p.robux === initialRobux)?.price ?? pricing[0]?.price ?? 0,
  );
  const [userData, setUserData] = useState({ name: "", robloxUsername: "", whatsapp: "" });
  const [createdOrder, setCreatedOrder] = useState<any>(null);
  const [proofToken, setProofToken] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const handleUserDataSubmit = async (data: typeof userData) => {
    setUserData(data);
    if (!selectedRobux || submitting) return;

    setSubmitting(true);
    setError("");
    try {
      const res = await createOrderAction({
        robuxAmount: selectedRobux,
        price: selectedPrice,
        name: data.name,
        robloxUsername: data.robloxUsername,
        whatsapp: data.whatsapp,
      });

      if (res.success && res.order && res.proofToken) {
        setCreatedOrder(res.order);
        setProofToken(res.proofToken);
        setStep(3);
      } else {
        setError(res.error || "Pesanan belum dapat dibuat. Coba lagi.");
      }
    } catch (err) {
      setError(`Pesanan belum dapat dibuat. ${(err as Error).message}`);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Card className="mx-auto max-w-2xl rounded-2xl p-5 sm:p-8 bg-[#111714] border-[#1e2a23]">
      <div className="mb-8">
        <ol className="grid grid-cols-5 gap-1.5 sm:gap-3" aria-label="Progres pemesanan">
          {steps.map((label, index) => {
            const state = step >= index + 1 ? "done" : "todo";
            return (
              <li key={label} className="flex flex-col items-center gap-2">
                <span
                  className={`flex h-8 w-8 items-center justify-center rounded-xl font-mono text-xs font-bold transition-colors duration-200 ${
                    state === "done"
                      ? "bg-[#00b869] text-[#05120b]"
                      : "border border-[#1e2a23] bg-[#0a0e0c] text-[#859a8e]"
                  }`}
                >
                  {index + 1}
                </span>
                <span
                  className={`w-full truncate text-center text-[11px] sm:text-xs ${
                    step === index + 1 ? "font-semibold text-foreground" : "text-muted-foreground"
                  }`}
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
          aria-label={`Langkah ${step} dari 5`}
        >
          <div className="h-full rounded-full bg-[#00b869] transition-[width] duration-200" style={{ width: `${(step / 5) * 100}%` }} />
        </div>
      </div>

      {error && (
        <p className="mb-5 rounded-xl border border-rose-500/35 bg-rose-500/10 px-3.5 py-2.5 text-sm text-rose-300" role="alert">
          {error}
        </p>
      )}

      {step === 1 && (
        <Step1Nominal
          pricing={pricing}
          selectedRobux={selectedRobux}
          onSelect={(robux, price) => { setSelectedRobux(robux); setSelectedPrice(price); }}
          onNext={() => setStep(2)}
        />
      )}
      {step === 2 && (
        <Step2UserData initialData={userData} onBack={() => setStep(1)} onSubmit={handleUserDataSubmit} />
      )}
      {step === 3 && createdOrder && (
        <Step3Payment order={createdOrder} rekeningList={rekeningList} qrImageUrl={qrImageUrl} onNext={() => setStep(4)} />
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
