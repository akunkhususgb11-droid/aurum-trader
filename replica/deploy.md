# Deploy checklist: Aurum Trader

Date: 2026-12-07  Commit: 5604e39  Go dari pengguna: belum

**Status: DEPLOY DITAHAN.** Tiga pemeriksaan preflight gagal (lihat bawah). Belum ada yang dipublikasikan. Branch `claude/magical-pascal-03p59l` tidak digabung ke `main`.

Hosting saat ini: GitHub Pages aktif di repo ini (`has_pages: true`, default branch `main`). Menggabung ke `main` berarti publish. URL yang diharapkan: `https://akunkhususgb11-droid.github.io/aurum-trader/` (belum diverifikasi, host itu tidak bisa dijangkau dari sesi ini).

## Preflight

- [x] e2e suite hijau: 21 lulus dari 22. Satu `todo` = B-002 (S4, a11y).
- [x] tidak ada bug S1 atau S2 yang terbuka. B-001 (S2) sudah diperbaiki di `ded3797`.
- [ ] **parity: GAGAL.** Skor 37,1. Must-have 7 dari 18 selesai. Catatan: kolom `clone` di `features.csv` belum diaudit, jadi angka ini batas bawah, bukan hasil sebenarnya. Perlu `/replica-diff` dulu.
- [ ] **rebrand sweep: GAGAL (exit 1).** Config: `MetaTrader, MetaQuotes, MQL5, MT5, MT4` dan domain metatrader5.com, mql5.com, metaquotes.net, metaquotes.com. 5 temuan:
  - 3 asli, komentar di `index.html`: baris 1270 ("seperti MT5"), 1506 ("gaya MT5"), 1646 ("seperti MT5"). Ikut terkirim ke browser.
  - 2 palsu, baris 11 dan 12: teks "MT4" kebetulan muncul di dalam data base64 ikon. Bukan nama produk. Perlu dikecualikan dari config atau ikon dipindah ke file `.png` (sweep melewati file biner).
- [n/a] store listing: tidak rilis ke App Store atau Play.
- [n/a] production build: tidak ada build, satu file `index.html` statis.
- [ ] **privacy policy dan terms: GAGAL, belum ada.** Halaman perlu menyebut pemroses data. App ini memanggil dari browser pengguna: `api.gold-api.com`, `data-api.binance.vision` / `api.binance.com`, dan `api.twelvedata.com` (memakai API key milik pengguna yang disimpan di `localStorage`). IP pengguna terkirim ke layanan itu.
- [n/a] hapus akun: tidak ada akun di server. Data hanya di `localStorage`. "Atur ulang akun" di Pengaturan menghapus state akun demo.
- [~] favicon, judul, OG image: favicon dan judul ("Aurum Trader") milik sendiri. **OG image dan meta description belum ada.**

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

## Watch

- [ ] error tracking: tidak ada. Opsional.
- [ ] uptime check pada URL halaman utama
- [ ] analytics: tidak ada
- [ ] alur inti di situs live: buka, buka posisi satu klik, tutup, reload, di desktop dan iPhone. Dilakukan pengguna setelah live.

## Yang perlu diselesaikan sebelum go

1. Tulis ulang 3 komentar yang menyebut MT5, dan tangani 2 temuan palsu "MT4" di data ikon.
2. Audit `features.csv` lewat `/replica-diff`, lalu putuskan batas must-have yang dianggap cukup.
3. Buat halaman privacy dan terms (dan catatan bahwa ini simulator, bukan layanan keuangan), tambahkan OG tags dan meta description.
