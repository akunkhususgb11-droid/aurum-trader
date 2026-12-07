# Recon map: MetaTrader 5 (iOS)

Scope: tampilan, font, dan animasi lima tab utama (Quotes, Chart, Trade, History, Settings) plus order ticket. Logika trading dan algoritma Aurum Trader tidak disentuh.
For: produk Aurum Trader milik pengguna sendiri (UI polish, bukan fitur baru).
Perangkat target: iPhone 11 Pro Max saja (414x896 pt, 3x, safe area atas 44 dan bawah 34). Algoritma (mesin harga dan trading) sudah sama dengan Aurum Trader, jadi tidak ikut dibandingkan.
Date: 2026-12-07

## Sources

| # | source | URL | notes |
| --- | --- | --- | --- |
| 1 | App Store listing (data lookup publik) | https://apps.apple.com/id/app/metatrader-5/id413251709?l=id | v5.0.6300, 2026-11-19, rating 4.84 dari 39.827. Deskripsi lengkap dibaca. Release notes cuma "Bug fixes and performance improvements". |
| 2 | App Store screenshots (6 iPhone) | listing di atas | disimpan di `replica/screens/s01..s06`. Hanya referensi, tidak masuk clone. iPad (4) tidak diambil. |
| 3 | Help center MetaQuotes | belum dibaca | host belum diizinkan di environment. Sumber terbaik untuk layar History dan Settings. |
| 4 | Screenshot MT5 asli dari iPhone 11 Pro Max pengguna (tema gelap, versi sekarang) | `replica/screens/ref-01..07.png` (tidak di-commit) | 7 gambar: Quotes, Chart (3 kondisi), Trade kosong, Riwayat, Pengaturan. Sumber utama ukuran dan warna. Screen recording untuk animasi masih belum ada. |

## Core loop

Lihat harga bid/ask live di Quotes, buka chart, kirim order buy/sell (satu klik atau lewat order ticket), lalu pantau posisi dan profit di tab Trade.

## Screens

Hanya layar yang terlihat di listing. Layar lain ditandai "belum terlihat".

| ID | screen | route / how to reach | purpose | key components | states seen |
| --- | --- | --- | --- | --- | --- |
| S01 | Quotes | tab 1 | daftar harga live | header (ikon pensil edit kiri, judul tengah), kolom search abu-abu rounded, baris simbol, tab bar | filled |
| S02 | Chart | tab 2 | analisis dan one-click trading | top bar (TF "H1", crosshair, indikator f, objek, ikon mode trade), bar SELL/BUY + stepper volume, candle, garis order putus-putus, price tag, sub-window MACD, sumbu harga dan waktu | filled, dengan posisi terbuka |
| S03 | Trade | tab 3 | akun dan posisi terbuka | judul saldo biru, ikon kartu kiri, plus kanan, tabel Balance/Equity/Margin/Free Margin/Margin Level, header "Positions", baris posisi | filled |
| S04 | Order ticket | dari Quotes atau Chart (belum jelas pemicunya) | kirim order | back chevron, simbol dengan dropdown, "Instant Execution", stepper volume, Stop Loss, Take Profit, Deviation, harga bid/ask, tombol Sell/Buy, banner oranye, keypad numerik | editing, banner hasil |
| S05 | News (Categories) | dari tab/menu lain (belum jelas) | feed berita MQL5 | judul "Categories ▾" biru, ikon tong sampah, baris artikel dengan ikon bulat, titik biru belum dibaca | filled |
| S06 | Authorization MQL5 | profil / chat | login komunitas | latar biru bermotif, field Login dan Password putih, tombol kuning Sign In, Facebook, Apple | default |
| S07 | History | tab 4 | riwayat trading | belum terlihat | belum terlihat |
| S08 | Settings | tab 5 | pengaturan | belum terlihat | belum terlihat |
| S09 | Symbol search / add | field search di Quotes | tambah simbol | belum terlihat | belum terlihat |
| S10 | Depth of Market | dari Quotes (per deskripsi) | Level 2 | belum terlihat | belum terlihat |
| S11 | Indicators dan objects | ikon di top bar Chart | tambah indikator dan objek | belum terlihat | belum terlihat |
| S12 | Journal dan logs | Settings (per deskripsi) | log aktivitas | belum terlihat | belum terlihat |

## Flows

```
F01 Lihat harga lalu kirim order
    S01 Quotes -> S04 Order ticket -> banner hasil -> S03 Trade
    happy path clicks: belum diukur (pemicu S01 -> S04 belum terlihat)
    edge: harga berubah saat ticket terbuka, deviation tidak diisi ("not set"), SL/TP tidak valid

F02 One-click trading dari chart
    S02 Chart (atur volume) -> tap SELL atau BUY -> garis order muncul -> S03 Trade
    happy path clicks: 2 (set volume sekali, lalu 1 tap)
    edge: volume di luar batas, spread melebar

F03 Tutup posisi
    S03 Trade -> pilih posisi -> S04 Order ticket (mode close) -> banner oranye "Close #... with Profit ..."
    happy path clicks: 3 (dugaan, dari banner di S04)
    edge: profit negatif, requote

F04 Baca berita
    S05 -> artikel (layar baca belum terlihat)

F05 Login komunitas MQL5
    S06 -> Sign In / Facebook / Apple
```

## Components

| component | variants | states | used on |
| --- | --- | --- | --- |
| Tab bar | 5 item ikon + label | aktif (biru), tidak aktif (abu) | semua |
| Nav bar | judul tengah, kiri/kanan ikon | default, biru (S05, S03) | semua |
| Search field | rounded abu-abu | kosong, fokus (belum terlihat) | S01 |
| Quote row | bid/ask | naik (biru), turun (merah) per tick | S01 |
| Harga dengan digit besar | prefix kecil, 2 digit besar, 1 digit superscript | warna mengikuti arah tick | S01, S02, S04 |
| One-click bar | SELL merah, BUY biru/merah, stepper volume | berubah warna mengikuti arah harga | S02 |
| Candle chart | candle hijau-teal naik, merah turun | live | S02 |
| Order line | garis putus-putus + label "BUY 5" / "SELL 5" + tag harga | buy biru, sell merah | S02 |
| Current price tag | teal, garis titik-titik | live | S02 |
| Sub-window indikator | MACD: histogram abu, signal merah putus-putus | | S02 |
| Position row | simbol tebal + "buy/sell N" berwarna, harga open → harga sekarang, profit kanan | profit biru/merah | S03 |
| Account summary | label kiri, nilai kanan | | S03 |
| Section header | "Positions" tebal, latar abu | | S03 |
| Stepper | -5 -1 nilai +1 +5, atau - nilai + | | S04 |
| Execution dropdown | "Instant Execution" | | S04 |
| Banner status | oranye | | S04 |
| Keypad numerik | bawaan iOS | | S04 |
| News row | ikon bulat gradien, 2 baris judul, sumber, tanggal, titik belum dibaca | dibaca / belum | S05 |
| Form login | field putih berdempet, tombol kuning, tombol putih sosial | | S06 |

## Observasi visual (untuk replica-design)

- **Ukuran layar:** screenshot listing berasal dari iPhone 8 (375 pt lebar), perangkat target 414 pt. Ukuran font dalam pt tetap berlaku, tata letak lebih lebar 39 pt.
- **Font:** angka harga, nama simbol, dan judul saldo memakai font condensed tebal (mirip Roboto Condensed Bold). Teks biasa memakai font sistem iOS (SF). Confidence: medium, dari screenshot saja. Clone sekarang menumpuk "Avenir Next Condensed" lalu "Roboto Condensed". Di non-iOS jatuh ke Roboto Condensed. Perlu dicek di screenshot HP.
- **Harga:** pola `1.12` kecil, `29` besar, `0` superscript. Digit kecil di depan, dua digit besar, satu digit kecil naik.
- **Warna:** biru sistem iOS untuk naik/buy, merah untuk turun/sell, teal untuk candle naik dan price tag, oranye untuk banner, kuning untuk Sign In. Nilai heksa tepat belum diukur.
- **Grid chart:** sangat tipis dan terang, sudah ditiru di commit "Kisi grafik lebih gelap dan tipis".
- **Pemisah baris:** garis tipis, tanpa kartu atau bayangan.

## Animasi

Tidak bisa diambil dari listing. Screenshot statis tidak menunjukkan transisi tab, geser bottom sheet, flash harga saat tick, kedip warna, animasi candle terakhir, dan gerak banner. Clone saat ini punya dua keyframe (`fd`, `pop`) dan beberapa transition 0.15 s sampai 0.3 s. Butuh screen recording dari HP asli supaya durasi dan easing bisa disamakan. **Ini celah terbesar recon ini.**

## Inferred data model

```
Symbol     name, description, digits, bid, ask, day_low, day_high, spread, last_tick_time
           evidence: S01 (baris), S02 (judul chart "Euro vs US Dollar"), S04
           confidence: high

Position   ticket, symbol, side (buy|sell), volume, open_price, current_price, profit, sl, tp
           evidence: S03 (baris), S04 (banner "Close #645718782 sell 5 at 1.12287 with Profit 315.00")
           confidence: high

Account    balance, equity, margin, free_margin, margin_level, currency
           evidence: S03 (tabel dan judul "375 630.38 USD")
           confidence: high

Order      type (instant | pending), symbol, volume, sl, tp, deviation, price
           evidence: S04, deskripsi ("full set of trade orders, including pending")
           confidence: medium

Candle     symbol, timeframe, time, open, high, low, close, tick_volume
           evidence: S02, deskripsi (9 timeframe: M1 M5 M15 M30 H1 H4 D1 W1 MN)
           confidence: high

Indicator  type, params, color  (MACD 12,26,9 terlihat)
           evidence: S02; deskripsi (30 indikator, 24 objek)
           confidence: medium

NewsItem   title, source, date, read
           evidence: S05
           confidence: high
```

Relationships: Account 1-n Position, Symbol 1-n Candle, Symbol 1-n Position, Position 0-1 Order (close), Chart 1-n Indicator.

## Feature matrix

See `features.csv`. Kolom `clone` sudah diisi dari bukti di repo (id view, git log, kode). Baris lain `no` dengan catatan "belum diaudit". Hitung lewat `replica-diff` setelah audit.

## Out of scope (cannot or should not be cloned)

- Data pasar asli dan koneksi broker. Aurum Trader memakai harga simulasi.
- Komunitas MQL5, chat, channel, dan marketplace (jaringan dan akun milik MetaQuotes).
- Feed berita MQL5 (konten berlisensi).
- Logo, ikon, dan teks hak cipta MetaQuotes. Aurum Trader harus tetap pakai ikon dan nama sendiri.
- Push notification dan suara dari platform desktop.

## Size

Screens 12 (6 terlihat), flows 5, entities 7. Hard parts: animasi dan timing yang cocok tanpa recording, font condensed yang konsisten lintas perangkat, interaksi chart (crosshair, zoom, geser). Size: S untuk UI polish pada lima tab yang ada. M kalau History, Settings, DOM, dan indikator juga disamakan.

## Gaps yang harus diisi sebelum `/replica-design`

1. Screen recording MT5 asli: tab switch, tap SELL/BUY, harga berubah, buka order ticket, tutup posisi, scroll Quotes.
2. Screenshot S07 History dan S08 Settings, serta layar yang belum terlihat.
3. Font: konfirmasi dengan zoom screenshot HP asli.
4. Izin host help center MetaQuotes jika mau dibaca.

## Pembaruan: referensi iPhone 11 Pro Max

Screenshot dari UI MT5 sekarang menggantikan screenshot listing (UI lama, tema terang) sebagai acuan. Layar yang sudah terlihat: S01 Quotes, S02 Chart (skala otomatis, zoom out, dengan bilah SELL/BUY), S03 Trade (kosong), S07 Riwayat (tab Posisi), S08 Pengaturan. Belum terlihat: baris posisi di Trade, order sheet, tab Order dan Persetujuan, mode ubah Quotes.
Hasil ukur ada di `replica/design/tokens.json`, spesifikasi di `replica/design/components.md`, dan selisih terhadap Aurum Trader di `replica/design/delta.md`.
Screenshot memuat data akun milik pengguna, jadi hanya disimpan di folder yang di-ignore.
