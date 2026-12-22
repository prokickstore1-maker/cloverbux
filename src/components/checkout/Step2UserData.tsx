import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface Step2Props {
  initialData: { name: string; robloxUsername: string; whatsapp: string };
  onBack: () => void;
  onSubmit: (data: { name: string; robloxUsername: string; whatsapp: string }) => void;
}

export function Step2UserData({ initialData, onBack, onSubmit }: Step2Props) {
  const [name, setName] = useState(initialData.name);
  const [robloxUsername, setRobloxUsername] = useState(initialData.robloxUsername);
  const [whatsapp, setWhatsapp] = useState(initialData.whatsapp);
  const [error, setError] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !robloxUsername.trim() || !whatsapp.trim()) {
      setError("Semua kolom wajib diisi.");
      return;
    }
    setError("");
    onSubmit({ name, robloxUsername, whatsapp });
  };

  return (
    <form onSubmit={handleSubmit}>
      <h2 className="text-lg font-bold text-white font-heading">Data pemesan</h2>
      <p className="mt-1 text-sm text-[#9eb0a6]">
        Pastikan username Roblox benar. Kami tidak meminta password.
      </p>

      {error && (
        <p className="mt-4 rounded-xl border border-rose-500/35 bg-rose-500/10 px-3.5 py-2.5 text-sm text-rose-300" role="alert">
          {error}
        </p>
      )}

      <div className="mt-5 space-y-4">
        <div>
          <label htmlFor="name" className="block text-sm font-medium text-[#e6eee9]">
            Nama pemesan
          </label>
          <Input
            id="name"
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Masukkan nama lengkap Anda"
            className="mt-1.5 bg-[#0a0e0c] border-[#1e2a23]"
          />
        </div>

        <div>
          <label htmlFor="username" className="block text-sm font-medium text-[#e6eee9]">
            Username Roblox tujuan
          </label>
          <Input
            id="username"
            type="text"
            required
            value={robloxUsername}
            onChange={(e) => setRobloxUsername(e.target.value)}
            placeholder="Masukkan username Roblox Anda"
            className="mt-1.5 bg-[#0a0e0c] border-[#1e2a23]"
          />
          <p className="mt-1 text-xs text-[#9eb0a6]">
            Akun tempat Robux dikirim.
          </p>
        </div>

        <div>
          <label htmlFor="wa" className="block text-sm font-medium text-[#e6eee9]">
            Nomor WhatsApp aktif
          </label>
          <Input
            id="wa"
            type="tel"
            required
            value={whatsapp}
            onChange={(e) => setWhatsapp(e.target.value)}
            placeholder="08xxxxxxxxxx"
            className="mt-1.5 bg-[#0a0e0c] border-[#1e2a23]"
          />
          <p className="mt-1 text-xs text-[#9eb0a6]">
            Untuk konfirmasi jika ada kendala.
          </p>
        </div>
      </div>

      <div className="mt-6 flex justify-between gap-3">
        <Button type="button" variant="outline" onClick={onBack} className="h-11">
          Kembali
        </Button>
        <Button type="submit" className="h-11 px-6 bg-[#00b869] hover:bg-[#00cf76] text-[#05120b] font-bold">
          Lanjut ke pembayaran
        </Button>
      </div>
    </form>
  );
}
