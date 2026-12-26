# Gastudio Project untuk Windows

Jendela Electron yang memuat aplikasi web di Vercel. Pembaruan aplikasi web langsung ikut. Installer hanya perlu dibuat ulang bila isi folder ini atau versi Electron berubah.

```
npm install
node node_modules/electron/install.js
npm start        # coba tanpa installer
npm run dist     # tes, lalu installer di dist/
```

Naikkan `version` di package.json setiap membuat installer baru. Perbarui Electron beberapa kali setahun, karena mesin browsernya tidak memperbarui diri.

- `aturan.js`: alamat aplikasi dan aturan tautan. Bila alamat Vercel berubah, ubah di sini dan di `gagal.html`. Data lokal terikat pada alamat, jadi buat cadangan dulu.
- `preload.js`: penyesuaian untuk halaman web (cetak menjadi PDF, tautan luar, dikte disembunyikan).
- Data tersimpan di `%APPDATA%\Gastudio Project` dan tidak dihapus saat aplikasi dicopot.
