# Build log: Aurum Trader mengikuti tampilan MT5 iOS

Acuan: `replica/screens/ref-01..07.png` (screenshot pribadi dari iPhone 11 Pro Max, tidak ikut ke repo) dan `replica/design/tokens.json`. Clone dirender di 414x896 dengan safe area 44 / 34, sama dengan iPhone 11 Pro Max.
Semua angka di bawah dicek ulang oleh `e2e/layout.test.cjs` (kasus L1 sampai L11). Tes yang sama gagal di file `index.html` sebelum build ini (L2 sampai L10 sebelum putaran pertama, L1, L9, L10 sebelum putaran kedua).

## Per layar

| ID | layar | tanggal | status | yang belum | yang lebih sulit dari perkiraan |
| --- | --- | --- | --- | --- | --- |
| S01 | Quotes | 2026-12-07 | selesai untuk ukuran dan warna | bentuk huruf harga belum dicek di iPhone (sandbox tidak punya Avenir Next Condensed). Mode edit daftar tidak ada di screenshot | kolom bid dan ask berpindah 8 px dan 2 px, ukuran digit naik tipis: 19 / 30 / 19 px |
| S02 | Chart | 2026-12-07 | selesai untuk ukuran dan warna | garis order putus-putus dan label BUY/SELL belum dibandingkan (tidak ada posisi di screenshot). Zoom dan geser belum dicek | grid lama memakai jarak 37.8 dan 45 px. Di ref garis harga tiap 40 px dan garis waktu tiap 48 px. Lebar sumbu harga 66 jadi 60 |
| S03 | Trade | 2026-12-07 | selesai untuk ringkasan akun dan keadaan kosong | baris posisi belum dibandingkan (screenshot Trade kosong) | ikon keadaan kosong ternyata tidak di tengah: gambarnya condong 5 px ke kiri di dalam kotak SVG-nya, jadi dipindah dan dibesarkan ke 165 px (L11) |
| S07 | History | 2026-12-07 | selesai untuk baris, ringkasan dan pil di bilah atas | tab Order dan Persetujuan belum ada di screenshot. Jarak ringkasan ke baris terakhir hanya perkiraan (dikurangi 6 px, huruf di sandbox beda) | urutan aturan CSS lama membuat ukuran simbol 16 px menang atas 19 px yang sudah ditulis. Pil punya tepi 1 px dan kapsul terpilih = segmen dikurangi 4 px di tiap sisi, bukan padding |
| S08 | Settings | 2026-12-07 | selesai untuk susunan kartu | ikon tile memakai ikon sendiri, bukan ikon asli (sengaja) | judul menimpa kartu akun karena bilah atas hanya 54 px (B-003). Kartu akun dan baris pertama ternyata satu kartu di ref |

## Yang diubah di `index.html`

- Warna menurut peran: naik `#3b82f6`, turun `#dd533f`, candle `#51a399` dan `#dd5e56`, tanda harga `#51a399`, tab aktif `#52abf8`, teks sekunder `#bbbbbb`. Konstanta `C_UP`, `C_DN`, `C_CU`, `C_CD`, `C_TAG` di JavaScript dan variabel di `:root`. Warna indikator, SL, TP, tombol hapus dan ikon tile tidak disentuh karena belum diukur.
- Warna candle bawaan lama yang sudah tersimpan di iPhone dipindah ke yang baru saat dimuat. Warna yang dipilih sendiri tetap (L8).
- Bilah atas: lingkaran 44 px termasuk tepi 1 px `#313131` (angka 42 sebelumnya hanya isi tanpa tepi), isi `#181818`, inset 20, jarak 12, titik tengah y 66. Tinggi minimal di semua tab. Tab Chart 89 px supaya bar satu klik mulai di y 89.
- History: pil segmen 262 px dari x 76, tinggi 48, titik tengah y 66, jarak 12 dari lingkaran, tepi 1 px, tiga segmen sama lebar, kapsul 79.3 x 40, huruf 15 px. Ringkasan bawah: jarak baris 23.3, inset 20, baris terakhir 96 px di atas tepi bawah saat digulir ke akhir (kelas `hist` pada `main`).
- Trade kosong: ikon 165 px dengan geseran supaya gambar 122 x 115 berpusat di (207, 448).
- Tombol geser di baris posisi sekarang punya nama untuk pembaca layar: "Menu posisi", "Ubah posisi", "Kelola posisi" (B-002).
- Persiapan publish: ikon baru buatan sendiri (koin emas "Au"; ikon lama terlalu mirip ikon aplikasi asli), `og.png`, meta description dan tag Open Graph, teks Privasi dan Peringatan di halaman Tentang, tiga komentar kode yang menyebut nama aplikasi asli ditulis ulang. Hasil di `replica/deploy.md`.
- Tab bar: pil 21 px dari tepi, tinggi 62, tepi 1 px `#313131`, isi rata `#181818`, kapsul aktif `#3a3a3a`. Tanpa blur dan tanpa bayangan.
- Pengaturan: satu kartu untuk header akun dan empat baris pertama, header punya chevron, pemisah 1 px `#37373a` mulai dari teks.

## Koreksi atas ukuran sebelumnya

- Margin pil tab bar: `delta.md` baris 7 menulis 28. Pindaian di tengah tinggi pil menunjukkan 21 (tepi kiri 21, kanan 393). Nilai 28 datang dari pindaian dekat ujung bulat. Sudah dibetulkan di `tokens.json`, `tokens.css`, `components.md`.

## Belum bisa dikerjakan dari sini

- Huruf: perlu screenshot clone dari iPhone yang sama untuk dibandingkan berdampingan.
- Animasi: perlu rekaman layar MT5 asli.
- Lembar order, tab Order dan Persetujuan, mode edit Quotes, baris posisi di Trade: tidak ada di screenshot.
- Skor paritas di `features.csv`: 37.1 sebelum build, 63.0 setelah bagian tampilan, 83.3 setelah audit (13 baris yang berstatus `no` atau `partial` ternyata sudah ada dan kini dijaga tes C1 sampai C5, F01 dan F04). Must-have 15 dari 19. Sisanya: dua animasi (butuh rekaman layar), huruf condensed (butuh iPhone), kolom Deviasi di order ticket.

## Putaran rekaman layar (2026-12-07 dan seterusnya)

Sumber: rekaman layar 121 s dari pengguna (888x1920, 24 fps). Tiap perubahan diukur dari frame, lalu dites di `e2e/layout.test.cjs` (L12 sampai L28) dan `e2e/quotes.test.cjs` (Q1 sampai Q9).

| bagian | status | catatan |
| --- | --- | --- |
| Popover, kapsul tab, dorong halaman, menu simbol, tabel dan mode edit Quotes | selesai | lihat `motion.md` |
| Lembar order, bar draf, morph lembar dan bar | selesai | L12 sampai L15 |
| Tab Trade: menu tengah, halaman Trade penuh, halaman ubah, swipe, popover massal | selesai | L16 sampai L19. "Tutup Saat" dibuat tutup langsung, "+" di tab Trade membuka halaman Trade. Keduanya tebakan |
| Kartu tekan lama di Riwayat | selesai | L20. Pegas dari rekaman, tutup tanpa animasi |
| Pengaturan: judul melayang, isi memudar di bawahnya | selesai | L21 |
| Panel hasil setelah order dikirim, bar Selesai, menu tekan lama Grafik | selesai | L22. Papan ketik angka iOS tidak ditiru |
| Halaman Objek: tombol, kartu, ikon alat, kartu objek, geser untuk Hapus | selesai | L23 |
| Bagian atas Grafik dari screenshot iPhone asli: lima ikon toolbar digambar ulang (silang empat lengan, huruf ƒ miring tebal, bentuk, jam dan kotak merah-biru), bar satu klik, kepala grafik, bingkai #333, label sumbu | selesai | L24. IoU ikon 0,94 sampai 1,00 terhadap screenshot. Font Avenir/SF tidak bisa diuji di sandbox |
| Gelembung Lot di lembar order (ketuk ikon volume): kaca blur 319,3 x 325, pegas buka 0,34 s, roda angka dengan tarik, empat tombol biru -0.1 -0.01 +0.01 +0.1, ketuk di luar menutup. Baris volume disesuaikan (unit 22 tinggi, ikon 10,7 x 13,2) | selesai | L25. Pegas ditiru dengan `linear()`. Roda dan tombol diukur dari rekaman 105,7 s sampai 106,9 s |
| Flash harga di Quotes | tidak ada | Rekaman 11,40 s sampai 11,78 s: tidak ada kedip, hanya warna angka ikut arah tick (biru naik, merah turun), sudah ada di clone. Animasi candle terakhir juga tidak ada, candle tumbuh per tick |
| Tab bar semua layar dari screenshot iPhone asli: lebar item 63,33 (Pengaturan 78) jarak 5, kapsul keluar 6 di tiap sisi, lima ikon di-trace dari piksel asli, label turun 1 px | selesai | L26. IoU ikon 0,98 sampai 1,00. Posisi svg dikunci ke kelipatan 3 piksel perangkat karena Chromium membulatkan ke piksel css |
| Ikon kosong Trade di-trace dari screenshot asli | selesai | L11. IoU 0,996 |
| Pengaturan: ubin 87 px dengan warna dan radius asli, baris tepat 48 dan 54, ikon putih di-trace (orang, surat, buku, jempol, kunci, terjemah, candle, daftar) | selesai | L27. Logo MQL5, Tradays dan Telegram tidak ditiru (merek), pakai simbol sendiri dengan warna ubin asli |
| Quotes: bendera ganda, mata uang dasar di depan, bulat 58 px | selesai | Urutan lapis dibalik sesuai asli |
| Grafik bawah: zoom awal 8 px per bar, garis sumbu di baris 2389 sampai 2391, tick di bawah label, segitiga #333 18 px dari tepi, tiga titik kecil di kolom harga, label simbol biru saat harga hidup | selesai | L28 dan L24. Rekaman memakai 8 px per bar juga |
| Bug: baris riwayat yang ditutup SL atau stop out tampil sebagai kartu bertumpuk | diperbaiki | Class `rsl` dipakai dua kali (baris riwayat dan panel hasil order, `position:fixed`). Baris riwayat sekarang `hsl` dan `htp`. Tes L29 |
| Riwayat seperti asli (screenshot iPhone pengguna): daftar bergulir di bawah bar atas yang melayang dengan pudar gelap, lingkaran dan kapsul kaca blur, untung positif biru, untung nol dikosongkan | selesai | L30. Pudar: alfa .85 di atas, .3 di 85 px, 0 di 128 px (diukur dari kecerahan teks) |
| Baris riwayat yang ditutup SL (screenshot IMG_6692): garis merah di tepi kiri setinggi baris penuh, 3 css px (9 x 171 piksel), warna #c84936. Sebelumnya 5 px dari atas dan bawah, #ff3b30 | selesai | L29. Warna garis TP (hijau) belum ada contoh asli |
| Popup notifikasi (toast) dimatikan atas permintaan pengguna. Flag `SHOW_TOAST = false`; teks tetap ditulis ke `#toast` yang tidak terlihat | selesai | L31. Pill toast di IMG_6694 ternyata toast clone sendiri (warna dan alfa sama persis dengan CSS-nya), bukan contoh asli, jadi geser 4,7 px sebelumnya dibatalkan |
| Kartu akun Pengaturan (IMG_6695): bentuk empat baris sudah sama. Bawaan: login 9 digit, server `AurumGlobal-Demo01`, `Access Server WEB 1`. Nama broker, nomor akun dan server asli sengaja tidak dijadikan bawaan di halaman publik; pengguna mengisinya sendiri di halaman Akun (tersimpan di perangkat, bertahan saat Akun baru) | selesai | L32. Posisi vertikal di IMG_6695 bergeser 15 px karena layar sedang ditarik (overscroll), posisi diam sudah cocok dengan 63b5fcd7 |
| Leverage Unlimited (nilai 0) jadi bawaan dan ada di daftar leverage. Margin yang ditahan 0, order hanya ditolak saat ekuitas di bawah nol, posisi terburuk ditutup saat ekuitas habis. Penolakan karena dana kurang tidak menampilkan tulisan apa pun (toast, panel order, halaman Trade) | selesai | F05-H1, F05-E1, F05-H2. Pesan lain (stop tidak valid, pasar tutup) di panel order masih tampil |
| Untung/rugi mengambang 3 angka di belakang titik (baris Trade, total di atas, tombol Tutup di halaman Trade dan panel posisi), semua angka ikut bergerak. Harga halus di bawah 1 poin dipakai khusus untuk hitungan ini; kutipan tetap 2 desimal, riwayat dan saldo tetap 2 desimal | selesai | F06-H1, L17 diubah ke 3 desimal. Posisi yang ditutup tetap dihitung dari kutipan 2 desimal |
| Harga live tidak kaku: tiap detak 0,5 detik ada getaran tipis (±6 sampai 14 sen, menarik kembali ke jalur candle asli), harga berubah di sekitar 85% detak | selesai | F07-H1. Berlaku untuk candle berjalan dengan jeda dan mode simulasi. Mode tanpa jeda sudah punya lompatan acak sendiri |
| Getaran harga dikunci di dalam High dan Low asli candle yang sedang jalan, dan menit yang selesai di M1 ditulis persis sama dengan data asli | selesai | F07-H2. Versi pertama getaran sempat melebarkan sumbu sampai 14 sen di luar data asli (B-008) |
| Profit mengambang kembali 2 angka di belakang titik (baris Trade, total di atas, tombol tutup), sama seperti Saldo dan Ekuitas, atas permintaan user | selesai | F06-H1 dan L17 sekarang mengharapkan 2 desimal |
| Saldo tidak pernah minus: kalau stop out bikin rugi lebih besar dari saldo, sisa rugi dihapus lewat deal balance "Saldo negatif dinolkan" dan saldo jadi 0. Ekuitas dan Margin Bebas yang ditampilkan juga tidak pernah di bawah 0 | selesai | F05-E2 |
| Tutup massal (semua, menguntungkan, rugi) menutup posisi satu per satu dari baris paling bawah, jeda makin cepat: posisi paling bawah 0,06 detik, turun rata sampai 0,03 detik di posisi paling atas (permintaan user), baris memudar dulu sebelum hilang | selesai | F03-H3, L19 menunggu sampai semua tertutup |
| Update tiap 10 detik: harga emas utama dicek tiap 10 detik (sebelumnya 30), hitungan "update berikut" di Quotes jalan 10 detik, dan candle berjalan dengan jeda mengikuti harga asli per detik (PAXGUSDT 1s) kalau tersedia, selain itu jalur acak seperti sebelumnya | selesai | dicek dengan fetch tiruan |
| Jam market mengikuti emas asli (waktu server UTC+2/+3): Sabtu-Minggu tutup, jeda harian 00:00-01:00 waktu server (22:00-23:00 UTC musim dingin), Jumat tutup 23:57, 25 Des dan 1 Jan tutup. Saat tutup harga diam dan order ditolak, mode simulasi juga | selesai | F02-E4 |
| Ikut market asli: harga emas utama (gold-api) dicek tiap 10 detik; kalau tidak bergerak lebih dari 90 detik, Aurum dianggap tutup: harga diam, order baru ditolak, Quotes menulis market tutup. Jadwal jam buka tetap dipakai sebagai cadangan | selesai | dicek dengan fetch tiruan dan jam Playwright |
| Suara dari file user: open.mp3 tiap posisi dibuka atau ditutup (manual, massal per posisi, SL/TP, stop out), MC.mp3 tiap BUY/SELL atau order ditolak (market tutup, dana tidak cukup, lot tidak valid). Audio dibuka di sentuhan pertama (aturan iPhone) | selesai | dicek dengan hitungan pemutaran di Chromium |
| Getar tiap posisi dibuka dan tiap order ditolak: navigator.vibrate di Android, sakelar tersembunyi (input switch) untuk haptic di iPhone iOS 18 ke atas | selesai | belum bisa dicek di iPhone asli dari sini |
| Market tutup dihapus atas permintaan user: tidak ada jadwal tutup, tidak ada deteksi harga diam, order tidak pernah ditolak karena market tutup. Harga selalu mengikuti candle yang masuk. Cek harga emas utama tetap tiap 10 detik | selesai | F02-E3 diganti; F02-E4 jeda harian dihapus |
| Getar lebih kuat: Android 150 ms (ditolak 300 ms), iPhone 5 ketukan haptic berurutan (ditolak 8) | selesai | |
| Pengaturan Sinkronisasi di halaman Harga & Jeda: tiap 10 detik (bawaan, seperti sebelumnya), tiap 0,5 detik (ambil candle asli tiap 0,5 detik), realtime (aliran WebSocket Binance PAXGUSDT kline_1m, tiap ada perubahan, dengan cadangan polling 2 detik). Cek harga emas utama 10 detik untuk mode 10 detik, 2 detik untuk mode lain | selesai | dicek dengan jumlah ambil data di jam Playwright |
| Trade: baris Margin, Margin Bebas dan Level Margin (tulisan dan angka) merah hanya saat level margin di bawah 50%; di 50% ke atas tidak ada yang merah | selesai | dicek di Chromium |
| Margin Bebas boleh minus lagi (Ekuitas - Margin), sama seperti rekaman aplikasi asli user (misal -863.78 di level margin 99%). Saldo dan Ekuitas tetap tidak pernah minus | selesai | |
| Banyak akun: Akun Baru membuat akun tambahan (akun lama tidak dihapus), Pengaturan > Ganti Akun menampilkan semua akun dengan saldo dan jumlah posisi, ketuk untuk pindah, Hapus (dua ketukan) untuk akun yang tidak aktif. Tiap akun menyimpan saldo, posisi, order, riwayat, leverage, mata uang sendiri; pengaturan harga dan grafik dipakai bersama | selesai | F08-H1 |
| Harga tidak pernah diam: getaran 8-25 sen tiap detak 0,5 detik, selalu berubah minimal 2 sen, boleh lewat sedikit (maks 25 sen) dari High/Low asli candle berjalan; kalau data menit berjalan belum ada, harga tetap bergetar di sekitar harga terakhir. Menit selesai tetap persis data asli. Penyebab diam sebelumnya: data PAXG sering datar (tanpa transaksi) dan getaran dikunci di dalam High/Low asli | selesai | F07-H1 (>= 36 dari 39 detak), F07-H2 |
| Jeda harga bertambah 1 jam dan 4 jam (teks jam di pengaturan, toast dan Quotes) | selesai | dicek dengan fetch tiruan |
| Teks pilihan di daftar pilih (rata kanan) tidak terbalik lagi di iPhone: "1 menit", bukan "menit 1" (tanda LRM). Baris Ganti Akun dipindah ke grup paling bawah Pengaturan supaya susunan baris atas tetap sama dengan aslinya | selesai | F05-H2 pilih lewat value, L27 lulus |
| Bot zone recovery (Pengaturan > Pengaturan > Bot), mengikuti gambar diam dari video contoh user: posisi awal searah candle M1 terakhir, stop order lawan arah sejauh zona dengan lot x pengali, bolak-balik; tutup semua saat total untung >= target. Saklar ON/OFF, lot awal, zona, target, pengali, maks langkah. Tidak dijamin selalu untung | selesai | dicek dengan jam Playwright |
| Ikon dompet (kartu) di kiri atas tab Trade: garis abu-abu polos tanpa latar bulat, strip tebal di atas dan 4 titik, seperti screenshot user. Ketuk untuk buka Kelola Saldo. Ikon digambar sendiri | selesai | |
| Belum dibandingkan | tersisa | popover Lot, animasi rilis swipe, kilatan harga, halaman Indikator |
