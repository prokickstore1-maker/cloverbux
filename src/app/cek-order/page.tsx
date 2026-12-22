import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { OrderTracker } from "@/components/tracking/OrderTracker";
import { getConfigValue } from "@/services/config";
import { DEFAULT_ADMIN_WHATSAPP } from "@/services/defaults";

export const revalidate = 300;

export default async function CekOrderPage() {
  const adminWhatsapp = await getConfigValue<string>("admin_whatsapp", DEFAULT_ADMIN_WHATSAPP);
  const qrImageUrl = await getConfigValue<string>("qr_image_url", "");

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <Navbar />
      <main className="flex-1 py-10 sm:py-14 px-4 sm:px-6">
        <div className="mx-auto max-w-xl text-center mb-6">
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white font-heading">
            Lacak Status Pesanan
          </h1>
          <p className="mt-1.5 text-sm text-[#9eb0a6]">
            Verifikasi akun Roblox terlebih dahulu lalu masukkan Order ID dari Admin WhatsApp.
          </p>
        </div>
        <OrderTracker
          adminWhatsapp={adminWhatsapp}
          qrImageUrl={qrImageUrl}
        />
      </main>
      <Footer />
    </div>
  );
}
