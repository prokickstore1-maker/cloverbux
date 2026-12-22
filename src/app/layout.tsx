import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans, Inter, JetBrains_Mono } from "next/font/google";
import { Toaster } from "sonner";
import { getConfigValue } from "@/services/config";
import { FloatingWhatsApp } from "@/components/FloatingWhatsApp";
import "./globals.css";

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["600", "700", "800"],
  variable: "--font-heading",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-body",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-mono",
  display: "swap",
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  title: "cloverbux - Topup Robux & Game Cepat, Aman & Terpercaya",
  description:
    "Beli Robux Roblox dan voucher game favorit via Group Payout & Game Pass langsung ke akun. Proses instan 5-30 menit, harga termurah, aman dan terpercaya.",
  keywords: ["cloverbux", "robux murah", "topup robux", "beli robux", "roblox indonesia", "top up game"],
  icons: {
    icon: "/brand/logo-icon.jpg",
    apple: "/brand/logo-icon.jpg",
  },
};

// Layout membaca config dari DB dengan ISR 5 menit dan revalidatePath saat admin menyimpan pengaturan.
export const revalidate = 300;

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const adminWhatsapp = await getConfigValue<string>("admin_whatsapp", "");

  return (
    <html
      lang="id"
      className={`${plusJakarta.variable} ${inter.variable} ${jetbrainsMono.variable}`}
    >
      <body className="min-h-screen w-full max-w-full min-w-0 overflow-x-hidden bg-background text-foreground antialiased selection:bg-[#00b869] selection:text-[#05120b]">
        {children}
        <FloatingWhatsApp whatsapp={adminWhatsapp} />
        <Toaster position="top-right" theme="dark" richColors closeButton />
      </body>
    </html>
  );
}
