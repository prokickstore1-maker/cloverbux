# cloverbux Design Specification

**Brand & Audience:** Platform top up game direct seller Indonesia (`Roblox`, `Mobile Legends: Bang Bang`, `Free Fire`, `PUBG Mobile`, `EA SPORTS FC Mobile`) untuk pemain yang menginginkan alur beli cepat, aman tanpa password, dan terpantau lewat Kode Cek Status serta Admin WhatsApp.

**Design Read:** Storefront top up game dan portal admin transaksi untuk gamer Indonesia, dalam bahasa visual Dark Gaming Modern (obsidian-forest + Clover Green), `Dial: ENERGY 2 / RHYTHM 2 / MOTION 1`.

**Dial:** `ENERGY 2 / RHYTHM 2 / MOTION 1`

---

## 1. Color Palette & WCAG AA Contrast

Active palette: 1 neutral dark base (`#0a0e0c` / `#111714` / `#1e2a23`) + 1 primary brand accent (`#00b869` / `#00cf76`). Semantic colors (`amber`, `sky`, `cyan`, `rose`) hanya dipakai untuk status transaksi nyata.

| Token | HEX | Role | Contrast Check |
| :--- | :--- | :--- | :--- |
| `--background` | `#0a0e0c` | Page canvas | n/a |
| `--card` | `#111714` | Primary card & panel surface | n/a |
| `--secondary` | `#161e1a` | Hover / nested surface | n/a |
| `--border` | `#1e2a23` | Subtle container divider | n/a |
| `--foreground` | `#f4f7f5` | Primary headings & text | `18.01:1` on `#0a0e0c` |
| `--secondary-foreground` | `#e6eee9` | Body & control text | `15.37:1` on `#111714` |
| `--muted-foreground` | `#9eb0a6` | Secondary labels & descriptions | `8.52:1` on `#0a0e0c`, `7.97:1` on `#111714` |
| Subtle / Placeholder | `#859a8e` | Input placeholder & quiet captions | `> 6.0:1` on `#0a0e0c` and `#111714` |
| `--primary` | `#00b869` | Primary CTA fill & active indicator | `7.34:1` with `#05120b` text |
| Accent text | `#00cf76` | Active price, code, & link highlight | `9.42:1` on `#0a0e0c`, `8.81:1` on `#111714` |

---

## 2. Typography

- **Heading (`--font-heading`):** `Plus Jakarta Sans` (`600, 700, 800`): geometris tegas dan tajam untuk judul storefront gaming Indonesia yang tetap ramah dibaca di layar ponsel.
- **Body (`--font-body`):** `Inter` (`400..700`): keterbacaan tinggi pada tabel admin, instruksi pembayaran, dan paragraf bantuan.
- **Mono (`--font-mono`):** `JetBrains Mono` (`500, 600, 700`): dipakai khusus untuk nilai operasional: `Order ID`, `Kode Cek Status`, nomor rekening, nomor langkah `01 - 04`, dan counter filter.
- **Numbers:** Gunakan `tabular-nums` pada harga, omset, KPI dashboard, dan jumlah paket agar kolom sejajar rapi.
- **Uppercase restraint:** Sub-label UI memakai sentence/title case normal; uppercase hanya untuk badge status/currency pendek atau header tabel data admin (`OrdersTable`).

---

## 3. Page Architecture (Conversion-First)

1. **Beranda (`/`):** `HeroSection` (ringkas 2 kolom + Akses Cepat Top Up 5 game) → `GameCatalogGrid` (poster bersih 2/3/5 kolom) → `HowToOrderSection` (4 langkah horizontal rail) → `PaymentStrip` → `Testimonials` (marquee dengan tombol pause) → `TrustSection` (asimetris 2 kolom) → `FaqSection` (layout 2 kolom).
2. **Checkout (`/topup/[game]`):** Layout 2 kolom storefront (sidebar kiri sticky berisi identitas game & quick game switcher; kolom kanan wizard 5 langkah dengan `<h1>` → `<h2>` → `<h3>`).
3. **Pelacakan (`/cek-order`, `/order/[id]`):** Indikator 2 langkah (`1. Verifikasi Roblox` → `2. Cek Order ID`).
4. **Admin Portal (`/admin`, `/admin/order/[id]`, `/admin/settings`):** Header sticky grouped dengan indikator tab aktif emerald, KPI berbasis data DB nyata, tabel dengan filter count nyata, dan sticky save bar solid di halaman pengaturan.

---

## 4. Radius, Elevation, Blur & Icons

- **Radius scale:** `rounded-2xl` (kartu utama, modal, section box), `rounded-xl` (tombol, input, sub-card, chip), `rounded-lg` (badge status, icon tile kecil).
- **Glassmorphism dose cap (`R-10`):** `backdrop-blur-md` **hanya** diterapkan pada sticky header navigasi (`Navbar.tsx` dan `AdminHeader.tsx`). Modal overlay QRIS dan sticky save bar admin memakai permukaan solid (`bg-black/85`, `bg-[#111714]`).
- **Elevation:** Utamakan border crisp `#1e2a23` ketimbang drop shadow besar; shadow hanya dipakai pada tombol mengambang (`FloatingWhatsApp`) dan sticky save bar admin.
- **Icons:** Motif utama `CloverIcon` (4-leaf geometric SVG brand mark) untuk identitas `cloverbux`. Ikon fungsional memakai `lucide-react` dengan stroke konsisten `2px` untuk kejelasan navigasi, aksi, dan status transaksi tanpa dekorasi emoji di UI.

---

## 5. One-Line Decision Log (`R-31`)

| Decision | One-Line Reason |
| :--- | :--- |
| Dark obsidian-forest palette (`#0a0e0c` + `#00b869`) | Menjaga identitas visual brand Cloverbux yang familiar bagi gamer sambil menaikkan kontras dan kebersihan tampilan dibanding dark grey-green lama. |
| Conversion-First homepage order | Memastikan katalog game dan shortcut 5 game langsung terjangkau di layar pertama tanpa scroll panjang. |
| `Plus Jakarta Sans` + `Inter` + `JetBrains Mono` | Membedakan hirarki judul storefront, instruksi bacaan, dan kode transaksi/nominal yang butuh kesejajaran `tabular-nums`. |
| 4-step horizontal rail (`HowToOrderSection`) | Mengikuti alur nyata Cloverbux (Pilih Paket → Isi ID & WA → Transfer & Upload Bukti → Konfirmasi WA untuk Order ID). |
| Solid surfaces with `backdrop-blur` only on headers | Menjaga performa render dan hierarki foreground tetap tajam tanpa menumpuk lapisan kaca. |
| Asymmetric `TrustSection` & 2-column `FaqSection` | Memvariasikan ritme visual antar section agar tidak mengulang pola judul-tengah + grid kartu seragam. |
| Crisp poster cards without SVG waves/domes | Membiarkan artwork game menjadi fokus utama sehingga kartu lebih cepat dipindai dan terasa modern. |
| Normalized `wa.me` links & 44px touch targets | Mencegah link WhatsApp rusak pada format nomor lokal dan menjamin kenyamanan tap di layar ponsel. |
| `CloverIcon` motif + `lucide-react` functional icons | Menjaga satu bahasa ikon rapi dan dapat dikenali tanpa mengandalkan emoji dekoratif di komponen UI. |
