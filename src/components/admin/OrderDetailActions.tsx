"use client";

import { useState } from "react";
import { updateOrderStatusAction } from "@/app/actions/admin-order";
import type { OrderStatus } from "@/lib/order-status";
import { Check, X, PlayCircle, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

interface Props {
  orderId: string;
  currentStatus: string;
  initialNote: string | null;
}

const actions = [
  { status: "approved", label: "Setujui pembayaran", icon: Check, destructive: false },
  { status: "processing", label: "Mulai pengiriman", icon: PlayCircle, destructive: false },
  { status: "completed", label: "Tandai selesai", icon: Check, destructive: false },
  { status: "rejected", label: "Tolak pesanan", icon: X, destructive: true },
] as const;

export function OrderDetailActions({ orderId, currentStatus, initialNote }: Props) {
  const [status, setStatus] = useState(currentStatus);
  const [note, setNote] = useState(initialNote || "");
  const [loading, setLoading] = useState(false);

  const handleUpdate = async (newStatus: OrderStatus) => {
    setLoading(true);
    try {
      await updateOrderStatusAction(orderId, newStatus, note);
      setStatus(newStatus);
      toast.success(`Status pesanan diperbarui: ${newStatus.replace("_", " ")}.`);
    } catch {
      toast.error("Gagal memperbarui status pesanan.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-4">
      <div>
        <label htmlFor="admin-note" className="block text-sm font-semibold text-white">
          Catatan admin
        </label>
        <p className="mt-0.5 text-xs text-[#9eb0a6]">
          Catatan ini dapat dilihat oleh pembeli pada halaman status pesanan.
        </p>
        <Input
          id="admin-note"
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="Contoh: Robux telah dikirim via Group Payout."
          className="mt-2 text-sm bg-[#0a0e0c] border-[#1e2a23]"
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 pt-1">
        {actions.map(({ status: nextStatus, label, icon: Icon, destructive = false }) => {
          const isCurrent = status === nextStatus;
          return (
            <Button
              key={nextStatus}
              type="button"
              variant="outline"
              disabled={loading}
              onClick={() => handleUpdate(nextStatus)}
              className={cn(
                "w-full h-11 justify-center text-xs sm:text-sm font-semibold",
                destructive
                  ? "border-rose-500/40 bg-rose-500/10 text-rose-300 hover:bg-rose-500/20 hover:border-rose-500/60 hover:text-rose-200"
                  : isCurrent
                  ? "border-[#00b869]/60 bg-[#00b869]/15 text-[#00cf76] hover:bg-[#00b869]/20"
                  : "border-[#1e2a23] bg-[#0a0e0c] text-[#e6eee9] hover:border-[#00b869]/45 hover:bg-[#161e1a]"
              )}
            >
              {loading && isCurrent ? (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              ) : (
                <Icon className="h-4 w-4" aria-hidden="true" />
              )}
              <span>{label}</span>
            </Button>
          );
        })}
      </div>
    </div>
  );
}
