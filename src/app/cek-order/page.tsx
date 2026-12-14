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
      <main className="flex-1 py-14 px-4">
        <OrderTracker
          adminWhatsapp={adminWhatsapp}
          qrImageUrl={qrImageUrl}
        />
      </main>
      <Footer />
    </div>
  );
}
