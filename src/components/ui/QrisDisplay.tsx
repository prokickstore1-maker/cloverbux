"use client";

import { useState, useEffect, useRef } from "react";
import { ZoomIn, Download, X, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

interface QrisDisplayProps {
  src: string;
  alt?: string;
  title?: string;
  subtitle?: string;
  className?: string;
}

export function QrisDisplay({
  src,
  alt = "QRIS Pembayaran",
  title = "QRIS Pembayaran",
  subtitle = "Scan QRIS untuk menyelesaikan pembayaran / aktivasi.",
  className,
}: QrisDisplayProps) {
  const [isZoomed, setIsZoomed] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const wasOpenRef = useRef(false);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setIsZoomed(false);
      }
    };
    if (isZoomed) {
      wasOpenRef.current = true;
      document.body.style.overflow = "hidden";
      window.addEventListener("keydown", handleKeyDown);
      closeBtnRef.current?.focus();
    } else {
      document.body.style.overflow = "";
      if (wasOpenRef.current) {
        wasOpenRef.current = false;
        triggerRef.current?.focus();
      }
    }
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isZoomed]);

  const handleDownload = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!src) return;

    try {
      setDownloading(true);
      if (src.startsWith("data:")) {
        const a = document.createElement("a");
        a.href = src;
        a.download = "qris-cloverbux.png";
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        toast.success("QRIS berhasil diunduh.");
        return;
      }

      try {
        const res = await fetch(src, { mode: "cors" });
        if (!res.ok) throw new Error("Gagal mengambil file");
        const blob = await res.blob();
        const blobUrl = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = blobUrl;
        a.download = "qris-cloverbux.png";
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(blobUrl);
        toast.success("QRIS berhasil diunduh.");
      } catch {
        // Fallback bila terkena CORS
        window.open(src, "_blank");
      }
    } catch {
      toast.error("Gagal mengunduh gambar QRIS.");
    } finally {
      setDownloading(false);
    }
  };

  if (!src) return null;

  return (
    <>
      <div
        className={cn(
          "rounded-2xl border border-[#1e2a23] bg-[#0a0e0c] p-4 text-center",
          className
        )}
      >
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <span className="text-xs font-bold text-[#00cf76]">
            {title}
          </span>
          <div className="flex items-center gap-1.5">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setIsZoomed(true)}
              className="h-11 px-3 text-xs text-[#e6eee9] hover:text-white hover:bg-[#161e1a]"
            >
              <ZoomIn className="h-3.5 w-3.5 mr-1 text-[#00b869]" aria-hidden="true" />
              Perbesar
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={downloading}
              onClick={handleDownload}
              className="h-11 px-3 text-xs border-[#1e2a23] bg-[#111714] text-[#e6eee9] hover:text-[#00cf76] hover:bg-[#161e1a]"
            >
              {downloading ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin mr-1" aria-hidden="true" />
              ) : (
                <Download className="h-3.5 w-3.5 mr-1" aria-hidden="true" />
              )}
              Download
            </Button>
          </div>
        </div>

        {/* Native button thumbnail preview with click to zoom */}
        <button
          ref={triggerRef}
          type="button"
          onClick={() => setIsZoomed(true)}
          aria-label={`Perbesar gambar ${title}`}
          className="group relative mx-auto block w-full max-w-sm overflow-hidden rounded-xl border border-[#1e2a23] bg-white p-3 transition-colors hover:border-[#00b869]/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00b869]"
        >
          <img
            src={src}
            alt={alt}
            width={320}
            height={320}
            className="mx-auto max-h-72 w-full object-contain transition-transform duration-200 group-hover:scale-[1.02]"
          />
          <span className="absolute inset-0 flex items-center justify-center bg-black/45 opacity-0 transition-opacity group-hover:opacity-100">
            <span className="inline-flex items-center gap-1.5 rounded-lg bg-[#0a0e0c]/95 px-3 py-1.5 text-xs font-semibold text-white border border-white/20">
              <ZoomIn className="h-3.5 w-3.5 text-[#00b869]" aria-hidden="true" />
              Klik untuk perbesar
            </span>
          </span>
        </button>

        {subtitle && (
          <p className="mt-3 text-xs text-[#9eb0a6]">{subtitle}</p>
        )}
      </div>

      {/* Lightbox / Fullscreen Zoom Modal */}
      {isZoomed && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={title}
          onClick={() => setIsZoomed(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative flex flex-col items-center max-h-[90vh] max-w-md w-full rounded-2xl border border-[#1e2a23] bg-[#111714] p-5"
          >
            {/* Modal Header */}
            <div className="flex w-full items-center justify-between gap-2 pb-3 border-b border-[#1e2a23]">
              <span className="text-sm font-bold text-white flex items-center gap-2">
                {title}
              </span>
              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={downloading}
                  onClick={handleDownload}
                  className="h-11 px-3 text-xs border-[#1e2a23] bg-[#0a0e0c] text-[#e6eee9] hover:text-[#00cf76]"
                >
                  {downloading ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin mr-1" aria-hidden="true" />
                  ) : (
                    <Download className="h-3.5 w-3.5 mr-1" aria-hidden="true" />
                  )}
                  Unduh
                </Button>
                <Button
                  ref={closeBtnRef}
                  type="button"
                  variant="ghost"
                  size="icon"
                  aria-label="Tutup pratinjau QRIS"
                  onClick={() => setIsZoomed(false)}
                  className="h-11 w-11 text-[#9eb0a6] hover:text-white hover:bg-[#1a241f] rounded-xl"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </Button>
              </div>
            </div>

            {/* Modal Image Display */}
            <div className="mt-4 flex items-center justify-center overflow-auto rounded-xl bg-white p-4 w-full">
              <img
                src={src}
                alt={alt}
                width={320}
                height={320}
                className="max-h-[60vh] max-w-full object-contain"
              />
            </div>

            <p className="mt-3 text-center text-xs text-[#9eb0a6]">
              Tekan <kbd className="px-1.5 py-0.5 rounded bg-[#161e1a] border border-[#1e2a23] text-[10px] text-[#e6eee9] font-mono">ESC</kbd> atau klik di luar untuk menutup.
            </p>
          </div>
        </div>
      )}
    </>
  );
}
