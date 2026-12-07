# Build log: Aurum Trader mengikuti tampilan MT5 iOS

Acuan: `replica/screens/ref-01..07.png` (screenshot pribadi dari iPhone 11 Pro Max, tidak ikut ke repo) dan `replica/design/tokens.json`. Clone dirender di 414x896 dengan safe area 44 / 34, sama dengan iPhone 11 Pro Max.
Semua angka di bawah dicek ulang oleh `e2e/layout.test.cjs` (kasus L1 sampai L8). Tes yang sama gagal 8 dari 8 di file `index.html` sebelum build ini.

## Per layar

| ID | layar | tanggal | status | yang belum | yang lebih sulit dari perkiraan |
| --- | --- | --- | --- | --- | --- |
| S01 | Quotes | 2026-12-07 | selesai untuk ukuran dan warna | bentuk huruf harga belum dicek di iPhone (sandbox tidak punya Avenir Next Condensed). Mode edit daftar tidak ada di screenshot | kolom bid dan ask berpindah 8 px dan 2 px, ukuran digit naik tipis: 19 / 30 / 19 px |
| S02 | Chart | 2026-12-07 | selesai untuk ukuran dan warna | garis order putus-putus dan label BUY/SELL belum dibandingkan (tidak ada posisi di screenshot). Zoom dan geser belum dicek | grid lama memakai jarak 37.8 dan 45 px. Di ref garis harga tiap 40 px dan garis waktu tiap 48 px. Lebar sumbu harga 66 jadi 60 |
| S03 | Trade | 2026-12-07 | selesai untuk ringkasan akun | baris posisi belum dibandingkan (screenshot Trade kosong) | tidak ada |
| S07 | History | 2026-12-07 | selesai untuk baris dan ringkasan | tab Order dan Persetujuan belum ada di screenshot | urutan aturan CSS lama membuat ukuran simbol 16 px menang atas 19 px yang sudah ditulis |
| S08 | Settings | 2026-12-07 | selesai untuk susunan kartu | ikon tile memakai ikon sendiri, bukan ikon asli (sengaja) | judul menimpa kartu akun karena bilah atas hanya 54 px (B-003). Kartu akun dan baris pertama ternyata satu kartu di ref |

## Yang diubah di `index.html`

- Warna menurut peran: naik `#3b82f6`, turun `#dd533f`, candle `#51a399` dan `#dd5e56`, tanda harga `#51a399`, tab aktif `#52abf8`, teks sekunder `#bbbbbb`. Konstanta `C_UP`, `C_DN`, `C_CU`, `C_CD`, `C_TAG` di JavaScript dan variabel di `:root`. Warna indikator, SL, TP, tombol hapus dan ikon tile tidak disentuh karena belum diukur.
- Warna candle bawaan lama yang sudah tersimpan di iPhone dipindah ke yang baru saat dimuat. Warna yang dipilih sendiri tetap (L8).
- Bilah atas: lingkaran 42 px, inset 20, jarak 13, titik tengah y 66. Tinggi minimal di semua tab. Tab Chart 89 px supaya bar satu klik mulai di y 89.
- Tab bar: pil 21 px dari tepi, tinggi 62, tepi 1 px `#313131`, isi rata `#181818`, kapsul aktif `#3a3a3a`. Tanpa blur dan tanpa bayangan.
- Pengaturan: satu kartu untuk header akun dan empat baris pertama, header punya chevron, pemisah 1 px `#37373a` mulai dari teks.

## Koreksi atas ukuran sebelumnya

- Margin pil tab bar: `delta.md` baris 7 menulis 28. Pindaian di tengah tinggi pil menunjukkan 21 (tepi kiri 21, kanan 393). Nilai 28 datang dari pindaian dekat ujung bulat. Sudah dibetulkan di `tokens.json`, `tokens.css`, `components.md`.

## Belum bisa dikerjakan dari sini

- Huruf: perlu screenshot clone dari iPhone yang sama untuk dibandingkan berdampingan.
- Animasi: perlu rekaman layar MT5 asli.
- Lembar order, tab Order dan Persetujuan, mode edit Quotes, baris posisi di Trade: tidak ada di screenshot.
- Skor paritas di `features.csv` ikut naik dari 37.1 ke 63.0. Fitur order dan chart yang berstatus `no` sebenarnya sudah ada dan lolos tes perilaku, tapi belum dibandingkan dengan acuan karena tidak ada screenshotnya.
