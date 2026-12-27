# Jadwal Jaga Dokter Umum RSIA Permata Bunda

Halaman web jadwal jaga dokter umum RSIA Permata Bunda Kandangan. Halaman ini file statis biasa, tanpa proses build, jadi bisa langsung jalan di GitHub Pages atau Vercel.

## Isi folder

- `index.html`: kerangka halaman (markup saja).
- `style.css`: semua tampilan, termasuk tema terang dan gelap.
- `app.js`: logika halaman. Bagian **CONFIG** di paling atas berisi id publikasi Google Sheets dan daftar tab bulan.
- `data.json`: data cadangan jadwal, dipakai kalau Google Sheets belum bisa dibaca.

## Dari mana datanya

Urutan saat halaman dibuka:

1. `data.json` dimuat dulu sebagai data cadangan.
2. Kalau ada data tersimpan di perangkat (cache), data itu yang tampil.
3. Halaman lalu membaca Google Sheets "JADWAL JAGA RSIA Permata Bunda 2026" yang dipublikasikan ke web. Kalau ada perubahan, tampilan ikut berubah dan cache diperbarui.

Jadi kalau jadwal di Sheets diubah, halaman ikut berubah tanpa perlu upload ulang.

## Menambah bulan baru

1. Buat tab bulan baru di Google Sheets, dengan format yang sama seperti bulan sebelumnya.
2. Buka tab itu, lalu salin angka `gid` dari link di browser (bagian `#gid=...`).
3. Di `app.js`, bagian CONFIG, tambahkan satu baris di paling atas daftar `TABS`, misalnya `["JAN 2027", 123456789],`. Nama tab harus sama persis dengan di Sheets.
4. Pastikan tab baru ikut dipublikasikan ke web (File > Bagikan > Publikasikan ke web).

Perubahan tampilan dan fitur halaman dikerjakan lewat Claude.
