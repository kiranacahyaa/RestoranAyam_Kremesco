# Kremes & Co. - Aplikasi Pemesanan Restoran Ayam

Aplikasi web pemesanan makanan untuk restoran ayam goreng kremes. Pembeli bisa memilih menu, menyusun pesanan, melihat total bayar secara langsung, lalu memantau status pesanan. Pengelola punya halaman admin untuk mengelola transaksi.

**UAS Pemrograman Web 1 (Paket D) - Business Web Application Development**
Tema: *Digital Food Ordering* | Studi kasus: *Restoran ayam* (absen 10)

| | |
|---|---|
| Nama | Kirana Cahya Arum |
| NIM | 241091700312 |
| Program Studi | Sistem Informasi, Universitas Pamulang (PSDKU Serang) |

## Tautan

- GitHub repository: [github.com/kiranacahyaa/RestoranAyam_Kremesco](https://github.com/kiranacahyaa/RestoranAyam_Kremesco)
- Website (GitHub Pages): [kiranacahyaa.github.io/RestoranAyam_Kremesco](https://kiranacahyaa.github.io/RestoranAyam_Kremesco/)
- Video demo dan penjelasan kode: https://youtu.be/_0wB704SFYU

## Teknologi

HTML5 (Semantic HTML), CSS3 (responsif, tema terang/gelap), JavaScript (ES6), jQuery 3.7.1, dan LocalStorage. Tanpa backend dan tanpa database.

## Cara menjalankan

1. **Lokal:** ekstrak proyek, lalu buka `index.html` di browser (Chrome atau Edge).
2. **Online:** buka link website di bagian Tautan.

Tidak perlu instalasi apa pun. jQuery dimuat dari CDN, dan bila internet tidak tersedia akan otomatis memakai salinan lokal di `js/jquery.min.js`.

**Akun admin (simulasi):** username `admin`, password `kremes2026`
**Kode promo:** `AYAM10` (diskon 10%) dan `HEMAT5` (diskon 5%)

## Fitur

### Fitur utama

1. **Katalog menu** - 13 menu (Ayam, Paket, Minuman, Tambahan) dengan foto, harga, dan modal detail. Ada filter kategori dan pencarian menu.
2. **Keranjang pesanan** - tambah menu, ubah jumlah (+/-), dan pilih level pedas (Tidak pedas sampai Level 3). Badge jumlah item tampil di menu navigasi.
3. **Perhitungan total otomatis** - subtotal, diskon 10% untuk belanja mulai Rp100.000, kode promo, pajak 10%, dan ongkir untuk pesanan antar. Ongkir Rp5.000 sampai 2 km, lalu tambah Rp2.500 per km (maksimal 15 km).
4. **Checkout dengan validasi form** - nama, nomor HP, tipe pesanan (makan di tempat, bawa pulang, antar), jarak antar, dan uang tunai. Pembayaran lewat Tunai (dengan kembalian), QRIS (simulasi), atau Transfer (kode unik dan unggah bukti).
5. **Struk dan nomor antrian** - setiap pesanan mendapat nomor antrian (A001, A002, dst., direset otomatis setiap hari), ID transaksi, estimasi waktu siap, dan tombol cetak struk.
6. **Pemantauan pesanan** - halaman *Pesanan Saya* mencari pesanan berdasarkan nomor antrian atau ID transaksi dan menampilkan progres Diproses, Siap, lalu Selesai.
7. **Dashboard admin** - ringkasan transaksi dan pendapatan, grafik 5 menu terlaris, filter status, ubah status pesanan, konfirmasi pembayaran, hapus transaksi, dan ekspor CSV.
8. **Kelola menu (CRUD)** - di tab *Kelola Menu* pada halaman admin, pengelola bisa menambah menu baru (nama, kategori, harga, deskripsi, isi, foto, favorit), mengubah, dan menghapus menu, lengkap dengan validasi. Perubahan langsung tampil di halaman Beranda dan Menu & Pesan, dan disimpan di LocalStorage. Tersedia tombol *Kembalikan menu awal*.

### Fitur tambahan

Tema terang/gelap (tersimpan di LocalStorage), tombol Keranjang di header yang langsung menuju ringkasan pesanan, kotak *Tampilkan password* pada login admin, login admin simulasi, simulasi pembayaran QRIS otomatis (10 detik), unggah bukti transfer, dan salin nomor rekening.

## Pemenuhan ketentuan soal

| Ketentuan | Implementasi |
|---|---|
| Minimal 3 halaman saling terhubung | 4 halaman: `index.html`, `menu.html`, `pesanan.html`, `admin.html` |
| Minimal 5 fitur utama | 8 fitur utama (lihat di atas) |
| HTML5 dan Semantic HTML | `header`, `nav`, `main`, `section`, `aside`, `article`, `footer`, `form`, `dl` |
| CSS responsif | `style.css`: CSS Grid, Flexbox, variabel CSS, dan `@media` bertingkat untuk tablet dan HP (860px, 480px, 350px): header menjadi dua baris dan tombol Keranjang menjadi ikon |
| JavaScript: function | `hitung()`, `tambah()`, `ubahQty()`, `validasi()`, `checkout()`, `buatStruk()`, dll. |
| JavaScript: selection | `if/else` dan operator ternary pada validasi, diskon, ongkir, dan status pesanan |
| JavaScript: looping | `for...of`, `map`, `filter`, `reduce` untuk menu, keranjang, dan riwayat |
| JavaScript: object | objek `MENU_AWAL`, `PROMO`, `BANK`, `ADMIN`, dan objek transaksi (`trx`) |
| DOM dan EventListener | `getElementById`, `querySelectorAll`, `innerHTML`, `addEventListener` (click, input, change, submit, keydown) |
| jQuery (minimal 1 fitur) | filter kategori (`hide`/`fadeIn`), notifikasi `toast` (`fadeIn`/`fadeOut`), badge keranjang, dan modal detail |
| Validasi form | `validasi()` di checkout, `validasiMenu()` di form menu, pencarian pesanan, dan login admin, dengan pesan error per kolom |
| CRUD | Menu: tambah, lihat, ubah, hapus (`simpanFormMenu`, `tampilDaftarMenu`, `initKelolaMenu`). Transaksi: buat (checkout), lihat, ubah status, hapus |
| LocalStorage | `cart`, `trx`, `menu` (daftar menu hasil kelola admin), `antri` dan `antriTgl` (nomor antrian harian), `tema` (dan `sessionStorage` untuk sesi admin) |

## Struktur folder

```
restoran_ayam/
├── index.html      Beranda dan menu favorit
├── menu.html       Menu, keranjang, checkout
├── pesanan.html    Pantau pesanan
├── admin.html      Dashboard admin
├── style.css       Seluruh gaya (responsif dan tema)
├── app.js          Seluruh logika program (ada daftar isi di bagian atas file)
├── js/
│   └── jquery.min.js   Salinan lokal jQuery (cadangan bila CDN gagal)
└── img/            Foto menu, logo, dan favicon
```

## Keamanan dan batasan

- Teks dari pengguna (nama, catatan, nama menu, dan sebagainya) disaring dengan fungsi `esc()` sebelum ditampilkan, untuk mencegah XSS.
- Data tersimpan di **LocalStorage per browser**, jadi pesanan yang dibuat di satu perangkat tidak otomatis terlihat di admin pada perangkat lain. Untuk penggunaan nyata dibutuhkan backend dan database.
- Login admin dan pembayaran (QRIS/transfer) hanya **simulasi** untuk keperluan demo, bukan sistem keamanan atau pembayaran sungguhan.
