import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { AktivasiForm } from "@/components/aktivasi/AktivasiForm";
import { getConfigValue } from "@/services/config";
import { DEFAULT_ADMIN_WHATSAPP } from "@/services/defaults";

export const revalidate = 300;

export const metadata = {
  title: "Aktivasi Pesanan - cloverbux",
  description: "Cek dan aktivasi nomor pesanan yang diberikan admin cloverbux.",
};

export default async function AktivasiPage() {
  const adminWhatsapp = await getConfigValue<string>("admin_whatsapp", DEFAULT_ADMIN_WHATSAPP);

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <Navbar />
      <main className="flex-1 py-10 sm:py-14 px-4 sm:px-6">
        <div className="mx-auto max-w-lg text-center mb-6">
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white font-heading">
            Aktivasi Pesanan
          </h1>
          <p className="mt-1.5 text-sm text-[#9eb0a6]">
            Masukkan nomor aktivasi yang diberikan admin melalui WhatsApp.
          </p>
        </div>
        <AktivasiForm adminWhatsapp={adminWhatsapp} />
      </main>
      <Footer />
    </div>
  );
}
