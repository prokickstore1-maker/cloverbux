"use client";

import { usePathname } from "next/navigation";
import { MessageCircle } from "lucide-react";
import { normalizeWhatsAppNumber } from "@/lib/utils";

export function FloatingWhatsApp({ whatsapp }: { whatsapp: string }) {
  const pathname = usePathname();
  const normalizedWa = normalizeWhatsAppNumber(whatsapp);

  // Di panel admin tidak perlu tombol "hubungi admin".
  if (!normalizedWa || pathname.startsWith("/admin")) return null;

  return (
    <a
      href={`https://wa.me/${normalizedWa}?text=${encodeURIComponent("Halo cloverbux, saya ingin bertanya soal pembelian top up game.")}`}
      target="_blank"
      rel="noreferrer"
      aria-label="Chat admin via WhatsApp"
      className="fixed bottom-5 right-5 z-50 flex h-13 w-13 items-center justify-center rounded-2xl border border-[#1e2a23] bg-[#25D366] text-[#05120b] shadow-lg shadow-black/40 transition-colors duration-150 hover:bg-[#1ebe5d] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00b869] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0a0e0c]"
    >
      <MessageCircle className="h-6 w-6 fill-current" aria-hidden="true" />
    </a>
  );
}
