# Aurum Trader vs MT5 (iPhone 11 Pro Max): what differs

Reference: `replica/screens/ref-01..07.png`. Aurum: `index.html` rendered at 414x896 with safe area 44 / 34. Fonts could not be compared here (the sandbox has no Avenir Next Condensed), so font rows compare size and colour only. Ordered by how visible the difference is.

**Status (2026-12-07): rows 1 to 23 are applied in `index.html`, see `replica/build-log.md`. Table below is the list as measured, "Aurum now" is the state before the build.** Corrections found while applying it:

- Row 7: the tab pill margin is 21, not 28 (scan at pill mid-height: left edge 21, right edge 393). Outer height is 62 with a 1 px rim, flat fill `#181818`, active capsule `#3a3a3a`.
- Rows 15 and 16 also needed a fix in a later CSS rule that overrode the 19 px symbol with 16 px.
- Second pass (nav and History, 2026-12-07): the nav circles are 44 wide including a 1 px rim, not 42, and 12 apart, not 13 (the first measurement took the fill only). The History pill is 262 wide from x 76, 48 high, centre y 66, with three equal 87.3 segments and a capsule inset 4 (79.3 x 40, labels 15 px). The History summary rows are 23.3 apart with inset 20, and end 19 above the tab pill when scrolled down. The Trade empty-state icon is 122.7 x 114.7 centred at (206.7, 448).
- New, not in the list: Settings top bar was 54 px high so the title sat on the first card (bug B-003); the account header and the first four rows are one card in MT5; the chart grid is 40 px (price) and 48 px (time) with a 60 px axis; the chart top bar is 89 px high so the one-click bar starts at y 89.

| # | Where | Aurum now | MT5 | Fix in `index.html` |
| --- | --- | --- | --- | --- |
| 1 | Down colour (prices, pct, profit) | `#ff4d4d` (`--pdn`), `#ff453a` (`--red`) | `#dd533f` | `:root` line 22, `.dn` |
| 2 | Up colour | `#3d8bff` (`--pup`), `#3a8bff` (`--blue`), `#2f7bf6` (`.bl`) three blues | `#3b82f6` | `:root`, `.bl` |
| 3 | Candle colours | up `#26a69a`, down `#ef5350` (`DEF().cs`, line 346) | up `#51a399`, down `#dd5e56` | `DEF().cs.up/dn`. Saved state overrides defaults, so the phone needs a reset of chart colours |
| 4 | Price tag and current-price line | `#2bb39e` (`--tag`) | `#51a399` | `:root --tag` |
| 5 | One-click bar fill | `#1d6fe0` (`--btn`), down `#e0533f` | `#3b82f6` up, `#dd533f` down | `.oc .sb` line 100, `.oc.dn .sb` line 101 |
| 6 | Active tab colour | `#3a8bff` (`--blue`) | `#52abf8` | `.tabbar button.on` line 45 |
| 7 | Tab bar size and position | margin 20, height 58, bottom gap 10 | ~~margin 28, height 61~~ margin 21, height 62 (with rim), bottom gap 21 | `.tabbar` line 43 |
| 8 | Nav circle buttons | 44 px, side inset 16 | 42 px, side inset 20, gap 13 | `.rb` line 35, `.nav` line 31 |
| 9 | Raised last digit of a price | 14 px | 19 px (same as leading digits) | `.price sup` line 52 and the `#v-quotes` override |
| 10 | Big price digits | 29 px | about 30 px | `#v-quotes .qr .price b` |
| 11 | Leading price digits | 18 px | about 19 px | `#v-quotes .qr .price` |
| 12 | Bid column right edge | 295 | 287 (ask 403 vs 401) | `#v-quotes .qr` grid columns, `.qr .px` |
| 13 | Secondary text colour (time, L:, H:) | `#c7c7cc`, `#d1d1d6` | `#bbbbbb` | `.qr .tm`, `.qr .ch`, `.prow .b` |
| 14 | History second line | `#a8a8ad`, 15 px | `#bababa`, 14 px | `.prow .b` line 140 |
| 15 | History symbol | 16 px | about 19 px | `.prow .cond` override |
| 16 | History row pitch | 59.2 | 57 | `.prow` line 138 |
| 17 | Chart TF label | 21 px | about 18 px | `renderChartNav` TF button |
| 18 | Chart axis text | `#c7c7cc`, 12.5 px with 0.9 px spacing | `#d9d9d9`, 12 px | `COL.axis` line 1793, canvas font lines 1882 to 1883 |
| 19 | Trade title | 22 px | about 23 px | `.nav .ttl` inner span |
| 20 | Trade summary labels | 17 px, inset 19, pitch 24.5 | 17 px, inset 20, pitch 23.3 | `.kvs` line 136, `.kv` line 137 |
| 21 | Settings cards | margin 16, gap 18 | margin 20, gap 20 | `.acard` line 152, `.grp` line 156 |
| 22 | Settings row | 52 / 61 high, tile 30, tile at x 32, text at x 76 | 48 / 54 high, tile 29, tile at x 40, text at x 84 | `.srow` line 157, `.srow .ic` line 160 |
| 23 | Settings separator | full width, `#333333` | starts at text (x 84), `#37373a` | `.srow + .srow` |
| 24 | Seen already matching | row pitch 68, flag size 30 at x 12 to 13, symbol 17.5, chart grid `#373c4c`, card fill `#1c1c1e`, card radius 22, bar height 40 and width 124 | | no change |

## Putaran rekaman layar

Ukuran dari rekaman layar (1 css px = 2.145 px video). Nilai lengkap ada di `replica/motion.md` dan di tes L12 sampai L24.

- Kartu tekan lama Riwayat: margin 8, radius 9, tinggi 201, header 56 (hijau `#031e01` untuk untung, merah tua untuk rugi), badan `#19181b`, teks nilai `#d1d1d6`, kisi S/L T/P dua kolom 145.4 px dan 190 px. Menu di bawahnya 100 tinggi dengan jarak 8. Layar redup 27 % tanpa blur.
- Panel hasil order: panel `#19181b` dari y 420.5 sampai bawah, radius atas 20, cakram tutup 24 px (`#353437`), pil Selesai 28 tinggi (`#1c2720`, teks `#4d895c`), teks 22 px dengan tinggi baris 28, biru `#0075ff`, merah `#de2e20`, hijau `#05ae24`.
- Bar Selesai: pil `#40844c` lebar 107.7, lingkaran centang hanya garis tepi putih 2 px, cakram jurnal 34 px `#272727`.
- Pengaturan: judul melayang, gradasi hitam 66 % di atas sampai y 51, 15 % di y 88, bening di y 126.

## Putaran screenshot iPhone (bagian atas Grafik, 1242 x 554)

Diukur per piksel dari foto asli (1 css px = 3 px), dites di L24.

- Ikon toolbar abu terang `#e6e6e6` (bukan putih). Silang: empat lengan bulat terpisah tebal 6 px (panjang 21 px) dan titik tengah r 3 px, kotak 60 x 60 px. Huruf ƒ: miring tebal, kait atas, palang tengah bersudut miring, lengkung kiri bawah, 38 x 53 px, bentuknya diambil dari tepi per baris. Bentuk: kurung siku, cincin r 15 tebal 6, segitiga sama sisi, tiap bentuk dipotong halo hitam 4 sampai 6 px. Jam: cincin elips 60 x 47 px dengan lubang bulat r 18,3, kiri `#c95b4b` kanan `#4e84e6`, celah hitam 2,8 px, jarum `#b3bec2`. Kotak: 60 x 42 px radius 6, pil `#b9bbc2` 24 x 12 dengan garis hitam 3 px.
- Label TF: Avenir Next Condensed, 17,4 px, putih. Bar satu klik mulai y 88 dengan garis 1 px `#333`; blok biru 41 tinggi dari y 89. SELL dan BUY regular (bukan semibold), 6 px dari kiri blok. Chevron tebal 5,95 px, ujung bulat, sudut 45 derajat, kotak 9 x 5,7 css.
- Kepala grafik: teks 12 px `#dbdbdb`, pitch baris 14,33, XAUUSD tebal, segitiga kecil 4,33 x 4,4 css (bukan glyph), TF reguler. Bingkai plot `#333`: garis kiri satu piksel fisik, garis atas dan garis sumbu setebal 1 css (sumbu di x 353,33). Kisi `#3c3c40` putus-putus 3 / 3. Label sumbu 11,3 px `#dbdbdb` dengan jarak huruf 0,3 px.

## Gelembung Lot

Dari rekaman 105,7 s sampai 106,9 s, dites di L25. Muncul dari ikon volume di lembar order: kaca `rgba(26,26,26,.6)` blur 30 px, radius 28, 319,3 x 325, ujung bawah 23,5 css di atas tengah baris volume, titik tumpu di ikon. Buka 0,34 s dengan pegas (overshoot 4,5 persen), tutup 0,13 s. Roda: radius 86,3, 20,2 derajat per baris, jarak 29,8, baris tengah 0.02. Tombol biru `#0a84ff` -0.1 -0.01 +0.01 +0.1.

## Putaran semua layar (13 screenshot penuh)

Diukur per piksel dari screenshot penuh 1242 x 2688, dites di L26 sampai L28.

- Tab bar: wadah 21 dari tepi, item berurutan mulai 31,33 dengan lebar 63,33 (Pengaturan 78) dan jarak 5. Kapsul pilihan = item + 6 di kiri dan kanan, tinggi 53,3. Tab tidak sama lebar. Ikon: Quotes 60 x 54 piksel (panah turun dan naik berbeda tinggi), Grafik 42 x 54 (dua candle persegi), Trade 60 x 60, Riwayat 65 x 60, Pengaturan 58 x 60. Semua di-trace dengan marching squares dari piksel asli.
- Ikon kosong Trade: 370 x 346 piksel, warna `#eff0f0`.
- Pengaturan: ubin 87 piksel di x 120, radius 20 piksel. Warna: hijau `#71c63e`, biru muda `#77c5f5`, oranye `#f2a947`, merah bata `#c23f38`, biru kelabu `#587cbf`, biru `#3d69c4`, biru langit `#55a8e8`, hijau muda `#76d671`, biru `#4a99f7`, abu bergradien. Baris satu teks 48 tinggi, dua teks 54.
- Bendera Quotes: dua lingkaran 58 piksel, offset 31,7 piksel. Mata uang dasar di depan dengan cincin hitam, mata uang kedua di belakang.
- Grafik: zoom awal 8 css per bar (grid tiap 48 css, label tiap dua grid). Garis sumbu 1 css di baris 2389 sampai 2391, tick `#333` 1 x 2,67 css di bawahnya, segitiga penanda `#333` (alas 9,33, tinggi 7,67) 18,17 dari tepi plot, tiga titik 3,33 css di tengah kolom harga. Label simbol `XAUUSD` biru `#3b82f6` selama harga hidup.

Tidak bisa diuji di sandbox: lebar huruf SF dan Avenir Next Condensed. Selisih lebar teks 3 sampai 5 persen di screenshot sandbox berasal dari huruf cadangan, bukan dari CSS.

## Riwayat (screenshot pengguna, 10.38)

Daftar bergulir di bawah bar atas dan di bawah status bar. Teks di bawahnya meredup: kecerahan 15 persen di 0 sampai 36 css, 70 persen di 85 css, penuh di 105 css. Lingkaran dan kapsul memakai kaca (abu 24 di atas hitam, blur sekitar 8 css). Untung positif biru, negatif merah, nol tidak ditulis. Baris `sell` merah, `buy` biru.

## Not covered here

- Font face and weight: needs a clone screenshot from the same phone next to the reference. If Aurum already shows Avenir Next Condensed on the phone, the typeface matches and the gap is weight or size.
- Animation: needs a screen recording of the real app.
- Trade position rows, order sheet, Order and Persetujuan tabs, and the Quotes edit mode: not in these screenshots.
- The AUDHUF row in ref-01 (`3961.62%`, bid 8965.94) is a data glitch from the broker feed. Do not copy it.
