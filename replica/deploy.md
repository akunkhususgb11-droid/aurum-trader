# Deploy checklist: Aurum Trader

Date: 2026-12-07  Commit: lihat `git log` (commit terakhir di branch sebelum digabung)  Go dari pengguna: ya ("jangan nunggu konfirmasi gw, lu megang kendali sampai jadi")

**Status: SIAP PUBLISH, dengan empat catatan terbuka di bawah.** Semua pemeriksaan yang bisa dikerjakan dari sini lulus. Yang tersisa butuh bahan dari pengguna (rekaman layar, screenshot dari iPhone), bukan kode.

Hosting: GitHub Pages dari repo ini (`has_pages: true`, branch `main`). Menggabung ke `main` berarti publish. URL yang diharapkan: `https://akunkhususgb11-droid.github.io/aurum-trader/`.

## Preflight

- [x] e2e suite hijau: 76 lulus dari 76, 0 todo. Empat file: `flows.test.cjs` (perilaku), `layout.test.cjs` (ukuran, warna dan waktu animasi dari screenshot dan rekaman layar acuan, L1 sampai L32), `quotes.test.cjs` (menu dan animasi Quotes, Q1 sampai Q9), `chart.test.cjs` (C1 sampai C5).
- [x] tidak ada bug S1 atau S2 yang terbuka. B-001 (S2), B-002, B-003, B-004 semuanya sudah diperbaiki dan dijaga tes.
- [~] parity: 85,0 dari 100 (49 baris dihitung). Must-have 15 dari 19 selesai. Skor naik dari 37,1 setelah kolom `clone` di `features.csv` diaudit satu per satu dengan tes atau screenshot. Empat must-have yang belum penuh:
  - Animasi pindah tab: sekarang diukur dari rekaman layar (kapsul 320 ms, layar memudar 220 ms), lihat `replica/motion.md`. Tinggal dicek oleh pemilik di iPhone.
  - Animasi buka dan tutup sheet: morph lembar dan bar 400 ms diukur dari rekaman. Animasi papan ketik angka iOS tidak ditiru.
  - Huruf condensed untuk harga: tumpukan font sudah menyebut Avenir Next Condensed lebih dulu, tapi bentuk huruf belum dicek di iPhone (sandbox tidak punya huruf itu).
  - Order ticket: kolom Deviasi tidak ada (simulator mengisi di harga pasar).
- [x] rebrand sweep bersih (exit 0, konfigurasi di `replica/brand.json`). Tiga komentar kode yang menyebut nama aplikasi asli sudah ditulis ulang. Dua temuan palsu "MT4" di data base64 ikon hilang karena ikon diganti.
- [n/a] store listing: tidak rilis ke App Store atau Play.
- [n/a] production build: tidak ada build, satu file `index.html` statis (plus `og.png`).
- [x] privasi dan peringatan: ada di halaman Tentang di dalam app (Pengaturan, Tentang). Isinya: tanpa akun, cookie, pelacak, iklan. Data hanya di penyimpanan lokal perangkat. Pemroses yang dihubungi dari browser pengguna: `api.gold-api.com`, `data-api.binance.vision` dan `api.binance.com`, serta `api.twelvedata.com` hanya jika pengguna mengisi kunci API sendiri. Layanan itu bisa melihat IP pengguna. Peringatan: simulator, bukan nasihat keuangan, tidak berafiliasi dengan broker mana pun.
- [n/a] hapus akun: tidak ada akun di server. "Akun Baru" di Pengaturan menghapus akun demo, posisi, order, dan riwayat. Data situs juga bisa dihapus dari pengaturan browser.
- [x] favicon, judul, OG image: ikon baru buatan sendiri (koin emas "Au" di latar gelap, 180 px, di dalam `index.html`), `og.png` 1200 x 630, meta description, tag Open Graph dan Twitter. Ikon lama (latar kisi biru dengan candlestick dan huruf "S" emas) bergaya sangat mirip ikon aplikasi asli, jadi diganti. Mengembalikannya: `git revert` commit ikon.
- [x] kontras warna: `contrast.py` 16 pasang, 0 gagal AA.

Catatan di luar sweep: sweep hanya memeriksa nama, domain, dan warna. Kemiripan tata letak dengan aplikasi aslinya tidak diperiksa dan keputusannya di pemilik proyek.

## Production

Semua n/a: tidak ada database, Stripe, OAuth, atau email. Tidak ada env var. Satu-satunya kunci adalah API key Twelve Data milik pengguna, disimpan di perangkatnya sendiri.

## Domain (hanya jika pakai domain sendiri)

Pengguna yang membeli domain dan mengatur DNS. Untuk GitHub Pages (cek ulang angkanya di dokumentasi GitHub sebelum dipakai):

- [ ] A @ -> 185.199.108.153, 185.199.109.153, 185.199.110.153, 185.199.111.153
- [ ] CNAME www -> `akunkhususgb11-droid.github.io`
- [ ] SPF, DKIM, DMARC: tidak perlu, app tidak mengirim email
- [ ] host kanonik dipilih (apex atau www), yang lain redirect
- [ ] HTTPS valid (Pages mengurus sertifikat setelah DNS cocok)
- Kalau domain sendiri dipakai, ganti `og:url` dan `og:image` di `index.html` ke domain itu.

## Watch

- [ ] error tracking: tidak ada. Opsional.
- [ ] uptime check pada URL halaman utama
- [ ] analytics: tidak ada
- [ ] alur inti di situs live: buka, buka posisi satu klik, tutup, reload, di desktop dan iPhone. Dilakukan pengguna setelah live.

## Yang masih butuh dari pengguna

1. Screenshot clone dari iPhone yang sama (Quotes, Trade, Riwayat), untuk membandingkan bentuk huruf dengan MT5 asli.
2. Rekaman layar MT5 asli (pindah tab, buka dan tutup lembar order, harga berubah) untuk mengukur animasi.
3. Screenshot layar yang belum ada di acuan: lembar order, baris posisi di Trade, tab Order dan Persetujuan di Riwayat, mode edit Quotes.
