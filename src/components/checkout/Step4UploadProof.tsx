"use client";

import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { UploadCloud, Loader2, AlertCircle, ShieldAlert } from "lucide-react";
import { toast } from "sonner";

interface Step4Props {
  orderId: string;
  proofToken: string;
  onSubmitProof: (orderId: string, proofUrl: string, proofToken?: string) => Promise<{ ok: boolean; error?: string }>;
  onSuccess: () => void;
}

const MIN_BYTES = 8 * 1024;
const MAX_BYTES = 4 * 1024 * 1024; // 4MB aman untuk Vercel Serverless (limit payload 4.5MB)
const MIN_DIM = 200;
const MAX_ASPECT = 6;
const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];

export function Step4UploadProof({ orderId, proofToken, onSubmitProof, onSuccess }: Step4Props) {
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const submittingRef = useRef(false);

  useEffect(() => {
    return () => {
      if (preview) URL.revokeObjectURL(preview);
    };
  }, [preview]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (uploading || submitted) return;
    const f = e.target.files?.[0];
    if (!f) return;

    if (!ALLOWED_TYPES.includes(f.type)) {
      setError("Format file harus JPG, PNG, atau WEBP.");
      setFile(null);
      setPreview(null);
      return;
    }

    if (f.size < MIN_BYTES) {
      setError("Ukuran gambar terlalu kecil. Unggah screenshot bukti transfer asli.");
      setFile(null);
      setPreview(null);
      return;
    }

    if (f.size > MAX_BYTES) {
      setError("Ukuran file maksimal 4MB.");
      setFile(null);
      setPreview(null);
      return;
    }

    const objectUrl = URL.createObjectURL(f);
    const img = new window.Image();
    img.onload = () => {
      const w = img.naturalWidth;
      const h = img.naturalHeight;
      const aspect = Math.max(w, h) / Math.max(1, Math.min(w, h));
      if (w < MIN_DIM || h < MIN_DIM || aspect > MAX_ASPECT) {
        URL.revokeObjectURL(objectUrl);
        setError("Dimensi gambar tidak valid untuk bukti transfer. Unggah screenshot struk transfer asli.");
        setFile(null);
        setPreview(null);
        return;
      }
      setError(null);
      setFile(f);
      setPreview(objectUrl);
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      setError("File gambar tidak dapat dibaca.");
      setFile(null);
      setPreview(null);
    };
    img.src = objectUrl;
  };

  const handleUploadAndSubmit = async () => {
    if (submittingRef.current || submitted) return;
    if (!file) {
      setError("Pilih file bukti transfer terlebih dahulu.");
      return;
    }

    submittingRef.current = true;
    setUploading(true);
    setError(null);

    let didSubmit = false;
    try {
      const form = new FormData();
      form.append("file", file);
      form.append("orderId", orderId);
      form.append("proofToken", proofToken);

      const res = await fetch("/api/upload", {
        method: "POST",
        body: form,
      });

      const json = await res.json();
      if (!res.ok || !json.url) {
        throw new Error(json.error || "Gagal mengunggah bukti.");
      }

      const submitRes = await onSubmitProof(orderId, json.url, proofToken);
      if (!submitRes.ok) {
        throw new Error(submitRes.error || "Gagal menyimpan konfirmasi.");
      }

      didSubmit = true;
      setSubmitted(true);
      toast.success("Bukti transfer berhasil dikirim!");
      onSuccess();
    } catch (err: any) {
      setError(err?.message || "Terjadi kesalahan saat mengunggah.");
    } finally {
      if (!didSubmit) {
        submittingRef.current = false;
      }
      setUploading(false);
    }
  };

  return (
    <div>
      <h2 className="text-lg font-bold text-white font-heading">Unggah bukti transfer</h2>
      <p className="mt-1 text-sm text-[#9eb0a6]">
        Kirimkan screenshot struk transfer bank atau e-wallet Anda.
      </p>
      <p className="mt-3 flex items-start gap-2.5 rounded-xl border border-[#1e2a23] bg-[#0a0e0c] px-3.5 py-2.5 text-xs text-[#e6eee9]">
        <ShieldAlert className="h-4 w-4 shrink-0 text-[#00b869] mt-0.5" aria-hidden="true" />
        <span>
          Hanya menerima 1x unggahan screenshot bukti transfer asli per pesanan. Foto duplikat atau gambar sembarangan akan ditolak otomatis dan membatasi akses perangkat Anda.
        </span>
      </p>

      {error && (
        <p className="mt-4 flex items-center gap-2 rounded-xl border border-rose-500/35 bg-rose-500/10 px-3.5 py-2.5 text-sm text-rose-300" role="alert">
          <AlertCircle className="h-4 w-4 shrink-0 text-rose-400" aria-hidden="true" />
          {error}
        </p>
      )}

      <label className="mt-5 flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-[#1e2a23] bg-[#0a0e0c] p-8 text-center transition-colors duration-150 hover:border-[#00b869]/70 hover:bg-[#161e1a]">
        <input
          type="file"
          accept="image/jpeg,image/png,image/webp"
          disabled={uploading || submitted}
          className="sr-only"
          onChange={handleFileChange}
        />
        {preview ? (
          <>
            <img
              src={preview}
              alt="Preview bukti transfer"
              width={320}
              height={224}
              className="max-h-56 rounded-xl border border-[#1e2a23] object-contain"
            />
            <span className="mt-3 text-sm text-[#9eb0a6]">
              Klik untuk mengganti gambar
            </span>
          </>
        ) : (
          <>
            <UploadCloud className="h-8 w-8 text-[#00b869]" aria-hidden="true" />
            <span className="mt-3 text-sm font-semibold text-white">
              Klik untuk memilih screenshot bukti transfer
            </span>
            <span className="mt-1 text-xs text-[#9eb0a6]">
              JPG, PNG, atau WEBP, maksimal 4MB
            </span>
          </>
        )}
      </label>

      <div className="mt-6 flex justify-end">
        <Button
          type="button"
          disabled={!file || uploading || submitted}
          onClick={handleUploadAndSubmit}
          className="h-11 px-6 bg-[#00b869] hover:bg-[#00cf76] text-[#05120b] font-bold disabled:opacity-50"
        >
          {uploading && <Loader2 className="h-4 w-4 animate-spin" />}
          {uploading ? "Mengirim bukti..." : "Konfirmasi pembayaran"}
        </Button>
      </div>
    </div>
  );
}
