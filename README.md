# Jadwal Jaga Dokter Umum RSIA Permata Bunda

Halaman web jadwal jaga dokter umum RSIA Permata Bunda Kandangan. Halaman ini file statis biasa, tanpa proses build, jadi bisa langsung jalan di GitHub Pages atau Vercel.

## Isi folder

- `index.html`: kerangka halaman (markup saja).
- `style.css`: semua tampilan, termasuk tema terang dan gelap.
- `app.js`: logika halaman. Bagian **CONFIG** di paling atas berisi id publikasi Google Sheets dan daftar tab bulan.
- `data.json`: data cadangan jadwal, dipakai kalau Google Sheets belum bisa dibaca.
- `api/tabs.js`: fungsi Vercel kecil yang membaca daftar tab Sheets yang dipublikasikan, supaya bulan baru muncul tanpa mengubah kode.

## Dari mana datanya

Urutan saat halaman dibuka:

1. `data.json` dimuat dulu sebagai data cadangan.
2. Kalau ada data tersimpan di perangkat (cache), data itu yang tampil.
3. Halaman lalu membaca Google Sheets "JADWAL JAGA RSIA Permata Bunda 2026" yang dipublikasikan ke web. Kalau ada perubahan, tampilan ikut berubah dan cache diperbarui.

Jadi kalau jadwal di Sheets diubah, halaman ikut berubah tanpa perlu upload ulang.

## Menambah bulan baru

1. Buat tab bulan baru di Google Sheets dengan format yang sama seperti bulan sebelumnya, dan beri nama seperti "JAN 2027".
2. Pastikan seluruh dokumen dipublikasikan ke web (File > Bagikan > Publikasikan ke web, pilih "Seluruh dokumen").
3. Selesai. Di Vercel, halaman membaca daftar tab lewat `api/tabs.js` lalu memuat bulan baru sendiri (daftar tab disimpan sementara sekitar 5 menit).

Daftar `TABS` di bagian CONFIG `app.js` tetap dipakai sebagai cadangan, misalnya bila halaman dibuka di luar Vercel. Kalau perlu, tambahkan satu baris di sana dengan nama tab dan angka `gid` dari link tab (`#gid=...`).

Perubahan tampilan dan fitur halaman dikerjakan lewat Claude.
