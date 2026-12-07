# Aurum Trader

Simulator trading emas (XAUUSD) dengan akun demo. Satu file `index.html`, tanpa build. Harga mengikuti market asli dengan jeda. Uang dan order tidak dikirim ke broker mana pun.

Live: https://akunkhususgb11-droid.github.io/aurum-trader/ (GitHub Pages, branch `main`).

Tampilan dirancang untuk iPhone 11 Pro Max (414 x 896, safe area 44 / 34), tema gelap, mengikuti susunan aplikasi trading seluler. Paling pas dipakai lewat Safari, menu Bagikan, "Tambah ke Layar Utama". Ikon di layar utama hanya berganti kalau ikon lama dihapus dan ditambahkan lagi.

## Jalankan

Buka `index.html` di browser, atau jalankan `python3 -m http.server` di folder ini.

## Tes

```bash
npm i -D playwright
node --test "e2e/*.test.cjs"
```

39 tes: perilaku (order, tutup posisi, SL/TP, order tunda, simpan data), ukuran dan warna tampilan, dan fitur chart (timeframe, zoom, gaya chart, indikator, objek). Lihat `e2e/README.md`.

## Isi repo

- `index.html`: seluruh aplikasi (HTML, CSS, JavaScript).
- `og.png`: gambar pratinjau untuk tautan.
- `e2e/`: tes Playwright.
- `replica/`: catatan kerja. Peta fitur dan skor paritas (`features.csv`), token desain, daftar bug, rencana tes, log build, dan checklist deploy (`deploy.md`). Screenshot acuan pribadi ada di `replica/screens/` dan tidak ikut repo.

## Privasi

Tanpa akun, cookie, pelacak, atau iklan. Data akun demo tersimpan di penyimpanan lokal browser. Untuk harga, browser menghubungi api.gold-api.com dan Binance, serta api.twelvedata.com kalau kamu mengisi kunci API sendiri.

## Peringatan

Simulator untuk belajar, bukan nasihat keuangan. Tidak berafiliasi dengan broker atau platform trading mana pun.
