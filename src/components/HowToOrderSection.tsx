const steps = [
  {
    number: "01",
    title: "Pilih Game & Paket",
    desc: "Tentukan game dan nominal Robux, Diamond, UC, atau FC Points.",
  },
  {
    number: "02",
    title: "Masukkan ID Akun & WA",
    desc: "Isi username atau User ID game dan nomor WhatsApp aktif, tanpa password.",
  },
  {
    number: "03",
    title: "Bayar & Unggah Bukti",
    desc: "Transfer tepat sesuai kode unik via QRIS/Bank lalu unggah screenshot struk.",
  },
  {
    number: "04",
    title: "Konfirmasi Admin WA",
    desc: "Kirim Kode Cek Status ke Admin WA untuk menerima Order ID dan memantau pengiriman.",
  },
];

export function HowToOrderSection() {
  return (
    <section
      id="cara-order"
      className="py-12 sm:py-16 border-b border-[#1e2a23] bg-[#0d120f] scroll-mt-16"
      aria-label="Cara Order"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-8">
          <div>
            <h2 className="text-xl sm:text-3xl font-extrabold tracking-tight text-white font-heading">
              Cara Pemesanan
            </h2>
            <p className="mt-1 text-xs sm:text-sm text-[#9eb0a6] max-w-xl">
              Alur order dari pemilihan paket hingga pengiriman dipantau jelas dalam empat langkah.
            </p>
          </div>
          <span className="font-mono text-xs text-[#00cf76]">
            01 - 04
          </span>
        </div>

        <ol className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((step, index) => (
            <li
              key={step.number}
              className="relative flex flex-col justify-between rounded-2xl border border-[#1e2a23] bg-[#111714] p-5"
            >
              <div>
                <div className="flex items-center justify-between gap-3 mb-4">
                  <span className="font-mono text-2xl font-bold tracking-tight text-[#00b869]">
                    {step.number}
                  </span>
                  {index < steps.length - 1 && (
                    <span
                      aria-hidden="true"
                      className="hidden lg:block h-px flex-1 bg-[#1e2a23]"
                    />
                  )}
                </div>
                <h3 className="text-base font-bold text-white font-heading">
                  {step.title}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[#9eb0a6]">
                  {step.desc}
                </p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
