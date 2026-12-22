import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { HeroSection } from "@/components/HeroSection";
import { GameCatalogGrid } from "@/components/GameCatalogGrid";
import { HowToOrderSection } from "@/components/HowToOrderSection";
import { PaymentStrip } from "@/components/PaymentStrip";
import { Testimonials, Testimonial } from "@/components/Testimonials";
import { TrustSection } from "@/components/TrustSection";
import { FaqSection } from "@/components/FaqSection";
import { getConfigValue, RekeningItem } from "@/services/config";
import {
  DEFAULT_REKENING,
  DEFAULT_ADMIN_WHATSAPP,
  DEFAULT_SERVICE_HOURS,
  DEFAULT_TESTIMONIALS,
} from "@/services/defaults";

export const revalidate = 300;

export default async function HomePage() {
  const [testimonials, adminWhatsapp, bannerUrl, rekeningList, serviceHours, qrImageUrl] =
    await Promise.all([
      getConfigValue<Testimonial[]>("testimonials", DEFAULT_TESTIMONIALS),
      getConfigValue<string>("admin_whatsapp", DEFAULT_ADMIN_WHATSAPP),
      getConfigValue<string>("banner_image_url", ""),
      getConfigValue<RekeningItem[]>("rekening", DEFAULT_REKENING),
      getConfigValue<string>("service_hours", DEFAULT_SERVICE_HOURS),
      getConfigValue<string>("qr_image_url", ""),
    ]);

  const activeTestimonials =
    testimonials && testimonials.length > 0 ? testimonials : DEFAULT_TESTIMONIALS;

  return (
    <div className="flex min-h-screen w-full max-w-full min-w-0 flex-col overflow-x-hidden bg-background">
      <Navbar />
      <main className="flex-1 w-full min-w-0 max-w-full overflow-x-hidden">
        <HeroSection bannerUrl={bannerUrl} serviceHours={serviceHours} />
        <GameCatalogGrid />
        <HowToOrderSection />
        <PaymentStrip rekeningList={rekeningList} qrImageUrl={qrImageUrl} />
        <Testimonials items={activeTestimonials} />
        <TrustSection whatsapp={adminWhatsapp} serviceHours={serviceHours} />
        <FaqSection />
      </main>
      <Footer />
    </div>
  );
}
