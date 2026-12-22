import { db } from "@/db";
import { orders } from "@/db/schema";
import { eq, or } from "drizzle-orm";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { OrderTracker } from "@/components/tracking/OrderTracker";
import { getConfigValue } from "@/services/config";
import { DEFAULT_ADMIN_WHATSAPP } from "@/services/defaults";
import { toPublicOrder } from "@/lib/public-order";

export const dynamic = "force-dynamic";

interface Props {
  params: Promise<{ id: string }>;
}

export default async function OrderAliasPage({ params }: Props) {
  const { id } = await params;
  const found = await db.query.orders.findFirst({
    where: or(eq(orders.orderId, id), eq(orders.code, id)),
  });
  const initialOrder = found ? toPublicOrder(found) : null;

  const adminWhatsapp = await getConfigValue<string>("admin_whatsapp", DEFAULT_ADMIN_WHATSAPP);
  const qrImageUrl = await getConfigValue<string>("qr_image_url", "");

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <Navbar />
      <main className="flex-1 px-4 sm:px-6 py-10 sm:py-14">
        <div className="mx-auto max-w-xl text-center mb-6">
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white font-heading">
            Status Pesanan
          </h1>
          <p className="mt-1.5 text-sm text-[#9eb0a6]">
            Verifikasi akun Roblox Anda untuk melihat rincian status pesanan.
          </p>
        </div>
        <OrderTracker
          initialCode={initialOrder ? id : ""}
          initialOrder={initialOrder ?? undefined}
          adminWhatsapp={adminWhatsapp}
          qrImageUrl={qrImageUrl}
        />
      </main>
      <Footer />
    </div>
  );
}
