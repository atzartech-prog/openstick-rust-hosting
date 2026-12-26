# 🦀 OpenStick Mini Web Hosting — Tutorial Interaktif Rust + SQLite + Cloudflare Tunnel

Aplikasi web statis interaktif berbasis **HTML, CSS, dan JavaScript murni** (tanpa framework & tanpa build step) yang memandu langkah demi langkah cara menyulap modem 4G Linux **OpenStick (ARM64 / MSM8916)** menjadi **web hosting mini hemat daya (~1.8 Watt)** menggunakan **Rust**, **SQLite**, **domain murah** (`.my.id` / `.biz.id`), dan **Cloudflare Tunnel** — **tanpa perlu sewa VPS dan tanpa IP Publik**.

---

## ✨ Fitur Aplikasi Tutorial

- **⚙️ Personalizer Konfigurasi Otomatis** — Masukkan domain, user/IP SSH OpenStick, nama aplikasi, port lokal, dan nama tunnel milikmu. Seluruh perintah terminal, `Cargo.toml`, `src/main.rs`, `systemd`, dan `cloudflared` di halaman otomatis terisi sesuai konfigurasi kamu.
- **🗺️ Diagram Arsitektur Interaktif** — Klik setiap komponen (`Pengunjung` → `Cloudflare Edge` → `cloudflared` → `Rust Web App` → `SQLite`) untuk memahami peran, konsumsi RAM, dan alur keamanan.
- **📊 Kalkulator Biaya & Daya (OpenStick vs VPS)** — Simulasi interaktif konsumsi listrik PLN (Rp/bulan), titik balik modal (BEP), serta total penghematan 1 tahun dan 3 tahun dibanding sewa VPS.
- **✅ Pelacak Progres Belajar** — Checklist interaktif 7 tahap yang tersimpan otomatis di `localStorage`.
- **📋 Copy-to-Clipboard & Multi-Tab** — Salin perintah dengan 1 klik, lengkap dengan pilihan metode cross-compile (`cargo-zigbuild`, `cross`, `gcc-aarch64`) dan metode Cloudflare Tunnel (Dashboard Token vs CLI `config.yml`).
- **🔍 Pencarian Cepat & Mode Gelap/Terang** — Pencarian instan (shortcut `/`) serta dukungan Dark Mode & Light Mode yang responsif di desktop maupun HP.

---

## 📚 Materi Tutorial (7 Tahap Lengkap)

1. **Persiapan Hardware & OS OpenStick** — Cek arsitektur `aarch64`, koneksi Wi-Fi `nmcli`, rekomendasi adaptor 5V 2A & heatsink.
2. **Optimasi RAM 512MB & eMMC 4GB untuk 24/7** — Aktivasi `zram-tools`, memindahkan log `journald` ke RAM (`volatile`) agar eMMC awet, dan mematikan layanan tak terpakai.
3. **Coding Web App Rust + SQLite** — Contoh aplikasi lengkap (`axum` + `tokio` + `rusqlite` fitur `bundled`) dengan SQLite **WAL Mode** dan profil release super ramping (`opt-level = "z"`, `lto = true`, `strip = true`).
4. **Cross-Compile ARM64 & Deploy** — Build binary statis `aarch64-unknown-linux-musl` dari PC/Laptop agar bebas error `GLIBC`, transfer via `scp`, dan setup service `systemd` auto-start dengan `MemoryMax=128M`.
5. **Beli Domain Murah & Hubungkan ke Cloudflare** — Panduan memilih domain ekonomis (`.my.id`, `.biz.id`, `.web.id`), mengganti Nameserver ke Cloudflare Free Plan, dan mengaktifkan SSL/TLS HTTPS.
6. **Cloudflare Tunnel (`cloudflared`) Anti-CGNAT** — Instalasi `cloudflared-linux-arm64`, integrasi via Zero Trust Dashboard Token atau CLI `config.yml`, plus tip `--protocol http2` untuk jaringan 4G/ISP yang membatasi UDP QUIC.
7. **Monitoring, Backup SQLite & Keamanan 24/7** — Cek suhu SoC MSM8916, backup atomik SQLite `.backup` terjadwal via `cron`, hardening SSH, serta bagian **Troubleshooting & FAQ**.

---

## 🚀 Cara Menjalankan Aplikasi

Karena aplikasi ini dibuat dengan **HTML, CSS, dan JavaScript murni**, kamu bisa menjalankannya secara langsung tanpa instalasi dependensi apa pun:

### 1. Buka Langsung di Browser
Clone repository ini lalu buka file `index.html` langsung di browser (Chrome, Firefox, Edge, Safari):

```bash
git clone https://github.com/atzartech-prog/openstick-rust-hosting.git
cd openstick-rust-hosting
```

### 2. Jalankan via Local Web Server (Opsional)
```bash
# Menggunakan Python 3
python3 -m http.server 8080

# Atau menggunakan Node.js (npx)
npx serve .
```
Lalu buka `http://localhost:8080` di browser.

### 3. Deploy Gratis ke GitHub Pages
1. Buka tab **Settings → Pages** di repository GitHub ini.
2. Pada **Build and deployment → Source**, pilih **Deploy from a branch**.
3. Pilih branch `main` dan folder `/ (root)`, lalu klik **Save**.
4. Aplikasi tutorial otomatis online di `https://atzartech-prog.github.io/openstick-rust-hosting/`.

---

## 📁 Struktur Proyek

```text
openstick-rust-hosting/
├── index.html      # Struktur utama aplikasi tutorial interaktif (7 tahap + kalkulator + diagram + FAQ)
├── styles.css      # Styling modern responsif, Dark/Light mode, komponen interaktif
├── app.js          # Logika kalkulator, personalizer konfigurasi, progres checklist, search & copy
├── .gitignore      # Konfigurasi file yang diabaikan Git
└── README.md       # Dokumentasi proyek
```

---

## 🛠️ Ringkasan Stack Hosting OpenStick

| Komponen | Teknologi | Estimasi Resource / Biaya |
| :--- | :--- | :--- |
| **Perangkat** | Modem OpenStick ARM64 (MSM8916, 512MB RAM, 4GB eMMC) | ~Rp120rb – Rp150rb (sekali beli) |
| **Listrik 24/7** | Charger USB 5V (~1.8 Watt rata-rata) | ~Rp1.800 – Rp2.500 / bulan |
| **Backend & Web** | Rust (`axum` + `tokio`) binary statis `musl` | ~6–12 MB RAM |
| **Database** | SQLite (`rusqlite` bundled, WAL mode) | 0 MB daemon tambahan |
| **Domain** | `.my.id` / `.biz.id` / `.web.id` | ~Rp15rb – Rp25rb / tahun |
| **Tunnel & HTTPS** | Cloudflare Tunnel (`cloudflared-linux-arm64`) + DNS + SSL | **Gratis (Rp0)** |

---

## 📄 Lisensi

Proyek ini dirilis untuk keperluan edukasi dan komunitas self-hosting. Bebas digunakan, dimodifikasi, dan dibagikan kembali.
