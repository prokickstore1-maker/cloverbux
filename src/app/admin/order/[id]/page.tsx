import { db } from "@/db";
import { orders, aktivasiCodes } from "@/db/schema";
import { eq } from "drizzle-orm";
import { notFound } from "next/navigation";
import { formatRupiah, formatDate, cn } from "@/lib/utils";
import { OrderDetailActions } from "@/components/admin/OrderDetailActions";
import { AktivasiCodeCard } from "@/components/admin/AktivasiCodeCard";
import { statusLabels, statusBadge } from "@/components/admin/OrdersTable";
import Link from "next/link";
import { ArrowLeft, MessageSquare, CheckCircle2, Clock } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export const dynamic = "force-dynamic";

interface Props {
  params: Promise<{ id: string }>;
}

export default async function AdminOrderDetailPage({ params }: Props) {
  const { id } = await params;
  const order = await db.query.orders.findFirst({ where: eq(orders.id, id) });

  if (!order) notFound();

  const aktivasi = await db.query.aktivasiCodes.findFirst({
    where: eq(aktivasiCodes.orderId, order.orderId),
  });

  const waNumber = order.whatsapp ? order.whatsapp.replace(/[^\d]/g, "").replace(/^0/, "62") : "";
  const waLink = `https://wa.me/${waNumber}?text=${encodeURIComponent(
    `Halo ${order.name}, kami dari Admin cloverbux mengenai pesanan Anda (${order.orderId}).`
  )}`;

  const accountText = order.gameZoneId
    ? `${order.gameUserId || order.robloxUsername} (Server/Zone: ${order.gameZoneId})`
    : (order.gameUserId || order.robloxUsername || "-");

  const itemText = order.itemName || (order.robuxAmount ? `${order.robuxAmount.toLocaleString("id-ID")} Robux` : "-");

  const details = [
    ["Kode cek publik", order.code],
    ["Game", order.game ? order.game.toUpperCase() : "ROBLOX"],
    ["Paket Item", itemText],
    ["ID Akun / Player ID", accountText],
    ["Nama pelanggan", order.name],
    ["Nomor WhatsApp", order.whatsapp],
    ["Kode unik transfer", `+${order.uniqueCode}`],
    ["Total pembayaran", formatRupiah(order.totalPrice)],
    ["Dibuat pada", formatDate(order.createdAt)],
  ];

  return (
    <div className="mx-auto max-w-4xl space-y-5 sm:space-y-6">
      <Link
        href="/admin"
        className="inline-flex min-h-10 items-center gap-1.5 text-xs sm:text-sm font-medium text-[#9eb0a6] transition-colors hover:text-white"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Kembali ke daftar pesanan
      </Link>

      <div className="flex flex-col gap-3 rounded-2xl border border-[#1e2a23] bg-[#111714] p-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-white font-heading">
            Detail pesanan
          </h1>
          <p className="mt-1 font-mono text-xs sm:text-sm text-[#00cf76] break-all">
            {order.orderId}
          </p>
        </div>
        <a
          href={waLink}
          target="_blank"
          rel="noreferrer"
          className={cn(
            buttonVariants(),
            "w-full sm:w-auto h-11 justify-center gap-2 bg-[#00b869] hover:bg-[#00cf76] text-[#05120b] font-bold"
          )}
        >
          <MessageSquare className="h-4 w-4" aria-hidden="true" /> Hubungi pelanggan
        </a>
      </div>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        <Card className="bg-[#111714] border-[#1e2a23]">
          <CardHeader className="pb-3 border-b border-[#1e2a23]">
            <div className="flex items-center justify-between gap-3">
              <CardTitle className="text-base text-white">Rincian transaksi</CardTitle>
              <Badge variant="outline" className={cn(statusBadge[order.status])}>
                {statusLabels[order.status] || order.status}
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="pt-4">
            <dl className="divide-y divide-[#1e2a23] text-xs sm:text-sm">
              {details.map(([label, value]) => (
                <div key={label} className="flex justify-between gap-3 py-2.5">
                  <dt className="text-[#9eb0a6] shrink-0">{label}</dt>
                  <dd
                    className={cn(
                      "text-right font-medium break-all text-[#e6eee9]",
                      label === "Total pembayaran" && "font-extrabold text-[#00cf76] tabular-nums",
                      (label === "Kode cek publik" || label === "Nomor WhatsApp" || label === "Kode unik transfer") && "font-mono"
                    )}
                  >
                    {value}
                  </dd>
                </div>
              ))}
            </dl>
          </CardContent>
        </Card>

        <Card className="flex flex-col bg-[#111714] border-[#1e2a23]">
          <CardHeader className="pb-3 border-b border-[#1e2a23]">
            <CardTitle className="text-base text-white">Bukti transfer</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-1 flex-col pt-4">
            <div className="flex flex-1 flex-col items-center justify-center rounded-xl border border-[#1e2a23] bg-[#0a0e0c] p-6 text-center">
              {order.paymentProof ? (
                <>
                  <span className="flex h-12 w-12 items-center justify-center rounded-xl border border-[#00b869]/35 bg-[#00b869]/12 text-[#00b869] mb-3">
                    <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
                  </span>
                  <p className="text-sm font-semibold text-white">Bukti transfer diterima</p>
                  <p className="mt-1 text-xs sm:text-sm text-[#9eb0a6] max-w-xs">
                    Cek screenshot bukti transfer yang dikirim otomatis ke Telegram admin.
                  </p>
                </>
              ) : (
                <>
                  <span className="flex h-12 w-12 items-center justify-center rounded-xl border border-[#1e2a23] bg-[#161e1a] text-[#9eb0a6] mb-3">
                    <Clock className="h-6 w-6" aria-hidden="true" />
                  </span>
                  <p className="text-sm font-semibold text-[#e6eee9]">Belum ada bukti transfer</p>
                  <p className="mt-1 text-xs sm:text-sm text-[#9eb0a6] max-w-xs">
                    Pembeli belum mengunggah screenshot pembayaran.
                  </p>
                </>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="bg-[#111714] border-[#1e2a23]">
        <CardHeader className="pb-3 border-b border-[#1e2a23]">
          <CardTitle className="text-base text-white">Tindakan admin</CardTitle>
        </CardHeader>
        <CardContent className="pt-5">
          <OrderDetailActions
            orderId={order.id}
            currentStatus={order.status}
            initialNote={order.adminNote}
          />
          <div className="mt-5">
            <AktivasiCodeCard orderId={order.id} initialCode={aktivasi?.code ?? null} />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
