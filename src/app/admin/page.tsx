import { db } from "@/db";
import { orders } from "@/db/schema";
import { desc } from "drizzle-orm";
import { OrdersTable } from "@/components/admin/OrdersTable";
import { formatRupiah } from "@/lib/utils";
import { ShoppingBag, Clock, CheckCircle, Wallet } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const allOrders = await db.query.orders.findMany({
    orderBy: [desc(orders.createdAt)],
  });

  const waitingVerify = allOrders.filter((o) => o.status === "waiting_verify").length;
  const completedOrders = allOrders.filter((o) => o.status === "completed");
  const totalRevenue = completedOrders.reduce((acc, curr) => acc + curr.totalPrice, 0);

  const metrics = [
    {
      key: "total",
      label: "Total order",
      display: String(allOrders.length),
      icon: ShoppingBag,
      valueClass: "text-white",
      iconClass: "text-[#e6eee9]",
      borderClass: "border-[#1e2a23]",
    },
    {
      key: "waiting",
      label: "Menunggu verifikasi",
      display: String(waitingVerify),
      icon: Clock,
      valueClass: waitingVerify > 0 ? "text-amber-300" : "text-white",
      iconClass: waitingVerify > 0 ? "text-amber-300" : "text-[#9eb0a6]",
      borderClass: waitingVerify > 0 ? "border-amber-500/35" : "border-[#1e2a23]",
    },
    {
      key: "done",
      label: "Order selesai",
      display: String(completedOrders.length),
      icon: CheckCircle,
      valueClass: "text-white",
      iconClass: "text-[#00b869]",
      borderClass: "border-[#1e2a23]",
    },
    {
      key: "revenue",
      label: "Total omset",
      display: formatRupiah(totalRevenue),
      icon: Wallet,
      valueClass: "text-[#00cf76]",
      iconClass: "text-[#00b869]",
      borderClass: "border-[#00b869]/30",
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-white font-heading">
          Dashboard pesanan
        </h1>
        <p className="mt-1 text-xs sm:text-sm text-[#9eb0a6]">
          Kelola dan proses transaksi top up multi-game cloverbux.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        {metrics.map(({ key, label, display, icon: Icon, valueClass, iconClass, borderClass }) => (
          <div
            key={key}
            className={`rounded-2xl border ${borderClass} bg-[#111714] p-4 sm:p-5 flex flex-col justify-between gap-3`}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs sm:text-sm font-medium text-[#9eb0a6] line-clamp-1">
                {label}
              </span>
              <span className="flex h-8 w-8 sm:h-9 sm:w-9 shrink-0 items-center justify-center rounded-xl border border-[#1e2a23] bg-[#0a0e0c]">
                <Icon className={`h-4 w-4 ${iconClass}`} aria-hidden="true" />
              </span>
            </div>
            <div className={`text-xl sm:text-2xl font-extrabold tracking-tight tabular-nums truncate ${valueClass}`}>
              {display}
            </div>
          </div>
        ))}
      </div>

      <OrdersTable orders={allOrders} />
    </div>
  );
}
