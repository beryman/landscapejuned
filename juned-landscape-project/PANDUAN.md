# Gastudio Project: Panduan

Aplikasi untuk memantau proyek lanskap dari **Survei, Penawaran, RAB, Opname, sampai Selesai**.

| Tab | Asal | Fungsi |
|---|---|---|
| **Beranda** | baru | Jumlah proyek per tahap, daftar perlu tindakan, kartu proyek berjalan |
| **Proyek** | Taman Kerja + LANDSPACE | Tahap proyek, lembar survei (foto, ukuran, volume, RAB survei, export PDF/Excel), penawaran, RAB, opname, tagihan, papan tugas, jadwal, absen, laporan foto, SOP |
| **Katalog** | PlantBase V1.8.4 | Katalog tanaman, material, kalkulator, RAB katalog |
| **Pengaturan** | baru | Nama perangkat, pasang aplikasi, cadangan, penyimpanan, pembaruan, sinkron |

## Alur kerja
1. **Proyek baru:** buat proyek. Aplikasi langsung membuka tab Survei.
2. **Survei:** tekan *Buat survei untuk proyek ini*, lalu ukur lokasi dan isi harga. Tombol *Kembali ke proyek* ada di bagian atas.
3. **Penawaran:** nilai diambil dari survei. Ubah bila ada negosiasi, kirim lewat WhatsApp, lalu tandai terkirim.
4. **RAB:** tekan *Disetujui klien, lanjut RAB*. Item survei menjadi RAB, dan selisih overhead, profit, diskon, serta pajak menjadi satu baris penyesuaian sehingga total RAB sama dengan nilai penawaran.
5. **Opname:** catat volume atau persen, lalu tagih owner dan bayar tukang sesuai progres.

**Fitur tambahan (versi 1.7.0)**
- **Nilai nego ikut ke PDF dan Excel.** Ubah *Nilai* di tab Penawaran, dan RAB di Survei menampilkan satu baris *Penyesuaian kesepakatan* sehingga total PDF dan Excel sama dengan yang dikirim ke klien. *Pakai total hitungan* di RAB Survei mengembalikannya.
- **Revisi penawaran.** Tiap *Tandai terkirim* menjadi R1, R2, dan seterusnya. Mengubah nilai setelah terkirim memunculkan *Kirim ulang sebagai R2*, dan penawaran tidak bisa disetujui sebelum itu.
- **Peringatan survei berubah.** Kalau total survei bergeser setelah RAB dibuat, muncul peringatan di atas tab proyek. Di tab *Tambah Kurang* pilih *Catat selisih sebagai tambah/kurang* atau abaikan.
- **Tambah Kurang.** Perubahan di tengah proyek dicatat terpisah dari penawaran awal. Yang disetujui masuk RAB (jadi ikut opname dan tagihan), dan *Nilai kontrak terkini* tampil di atas proyek.
- **Survei batu alam dan cat tekstur.** Saat membuat survei, pilih *Batu alam* atau *Cat tekstur*. Material dan item RAB langsung disiapkan dan aktif di semua bidang. Di lembar survei, menu *Material* punya tombol *Tambah material* untuk menambahkannya kemudian. Angka kebutuhan per m² (perekat 5 kg, nat 0,5 kg, sealer 0,3 liter; plamir 0,6 kg, cat dasar 0,1 liter, cat tekstur 1,2 kg, coating 0,1 liter) adalah perkiraan umum. **Sesuaikan dengan data produk dan hasil contoh di lapangan.**
- **Isi harga dari katalog.** Di tab Survei, tombol itu mengisi harga item yang namanya cocok dengan katalog Tanaman. Item yang ragu atau namanya terlalu umum dilewati, dan harga yang sudah terisi tidak diubah.
- **Paket pekerjaan.** Di tab Papan, satu ketukan mengisi tugas dari template beberapa jenis pekerjaan (misalnya taman + kolam).
- **Laporan cepat.** Di tab Laporan: foto, catatan, dan volume dalam satu langkah. Volume otomatis masuk opname.

**Fitur tambahan (versi 1.8.0)**
- **Survei sesuai jenis pekerjaan.** Survei batu alam menyebut *Area pasang batu*, survei cat tekstur menyebut *Area dinding*, dan taman tetap *Area taman*. Jenis bisa diubah lewat *Ubah info* di lembar survei.
- **Gemini mengenali tanaman dari foto.** Di Katalog › Tambah tanaman, pilih foto dan kolom nama, nama ilmiah, famili, kategori, tinggi, jarak tanam, cahaya, penyiraman, dan pemupukan terisi otomatis. Hanya kolom yang masih kosong yang diisi. Isi kunci di Katalog › Pengaturan & Backup (kunci gratis dari aistudio.google.com/apikey). Kunci ikut sinkron ke perangkat lain (lihat versi 1.10.0) dan tidak masuk file cadangan; hasilnya selalu perlu diperiksa.
- **Koneksi Supabase tersimpan.** Lihat **SINKRON.md**.
- **Cadangan Google Drive.** Lihat **GOOGLE-DRIVE.md**.

**Fitur tambahan (versi 1.9.0)** — semuanya di tab Katalog
- **Katalog untuk klien.** Di *Database Tanaman* tekan *Katalog klien*: pilih tanaman, isi judul dan nama klien, lalu *Cetak / simpan PDF* (pilih "Simpan sebagai PDF" di dialog cetak) atau *Unduh file*. Isinya foto, nama lokal dan ilmiah, ukuran, cahaya, dan harga satuan bila dicentang. Bila cetak tidak tersedia di perangkat, unduh file lalu cetak dari browser.
- **Rekomendasi tanaman.** Menu *Rekomendasi Tanaman*: pilih cahaya lokasi (terik, semi teduh, teduh), luas area, tinggi maksimal, dan fungsi/kategori. Hasilnya tanaman dari katalog Anda yang cocok, dengan perkiraan jumlah (luas ÷ jarak tanam²) dan biaya. Tanaman yang kolom cahayanya kosong tetap muncul di urutan akhir. *Buat katalog klien dari hasil* mengirim hasilnya ke katalog klien.
- **Impor banyak foto.** Menu *Impor Banyak Foto*: pilih sampai 10 foto, Gemini mengenali satu per satu, lalu Anda mencentang yang disimpan. Yang namanya sudah ada di katalog tidak tercentang. Bila kunci salah atau kuota habis, sisa foto dilewati. Harga dan stok awal 0 dan perlu Anda isi.
- **Pengaturan Katalog dirapikan.** Panel cloud, endpoint AI, data aplikasi, dan pemeriksaan data dihapus. Sinkron antar perangkat memakai Pengaturan utama aplikasi.

**Fitur tambahan (versi 1.10.0)** — Gemini
- **Foto impor terlihat dan hasilnya bisa diedit.** Di *Impor Banyak Foto* foto yang dipilih langsung tampil sebelum dikenali. Tiap hasil punya kolom nama lokal dan ilmiah yang bisa diubah, tombol *Cari dari nama*, dan pilihan "Mungkin:" dari alternatif Gemini. Bila nama diubah tanpa *Cari dari nama*, hanya nama yang disimpan, sedangkan data tanaman yang salah dikenali dibuang.
- **Isi dari nama.** Di form Tambah tanaman, tombol *Isi dari nama* mengisi data dari nama lokal atau ilmiah, bukan dari foto. Kolom yang tadinya diisi Gemini dari foto yang salah ikut diperbarui, sedangkan ketikan Anda sendiri tidak ditimpa.
- **Kunci Gemini ikut sinkron.** Isi sekali di Katalog › Pengaturan & Backup; perangkat lain yang login ke akun yang sama ikut memakainya (lihat **SINKRON.md** untuk catatan keamanan). Kunci lama yang hanya ada di satu perangkat dipindahkan otomatis. Kunci tidak masuk file cadangan.
- **Tes koneksi.** Tombol di panel Gemini memeriksa kunci dan menyebut model mana yang bekerja, atau alasan gagalnya (kunci salah, kuota habis, server sibuk).
- **Model bawaan** sekarang `gemini-3.6-flash`, dengan `gemini-3.5-flash` dan `gemini-3.5-flash-lite` sebagai cadangan.

**Fitur tambahan (versi 1.11.0)** — lembar Survei
- **Kalkulasi dan Material jadi dua menu.** Di bilah atas lembar survei sekarang ada Daftar, Foto, Kalkulasi, Material, RAB, dan Ekspor. Tab Material yang dulu di dalam Pengukuran sudah tidak ada.
- **Material sesuai jenis proyek.** Proyek taman hanya menampilkan material taman, proyek batu alam hanya material batu alam, dan proyek cat tekstur hanya material cat tekstur, baik di menu Material, tabel Kalkulasi, maupun panel bidang. Material jenis lain tidak dihapus, hanya disembunyikan, dan ada catatan jumlahnya. Material yang sudah dipakai suatu bidang tetap tampil agar tidak ada volume yang tersembunyi.
- **Tambah material untuk kebutuhan lain.** Tombol *Tambah material* menawarkan paket jenis lain (misalnya paket Taman untuk proyek batu alam) dan *Material buatan sendiri*. Yang ditambahkan tetap tampil di proyek itu. Bila proyek belum punya material jenisnya sendiri, ada tombol untuk menambahkannya.
- **Tampilan desktop dirapikan.** Menu atas berupa deretan tab teks yang rata kiri (bukan bilah HP yang direntangkan), isi halaman sejajar dengan tab, header tabel Kalkulasi terang, dan pesan "belum ada bidang" tidak lagi terpotong. Warna disamakan dengan aplikasi utama (krem, hijau tua, satu aksen emas), ikon hiasan pada kartu angka dan kartu proyek dihapus, dan pemisah titik tengah diganti koma.

**Fitur tambahan (versi 1.12.0)** — Login
- **Layar login di awal aplikasi.** Masuk sekali per perangkat dengan akun yang sama, lalu data turun otomatis. *Pakai tanpa login* tetap tersedia. Lihat **SINKRON.md**.

**Perbaikan tampilan HP (versi 1.12.1)** — lembar Survei
- Di layar HP (lebar di bawah 600 px) huruf sedikit dikecilkan, kontrol dipadatkan, dan bilah menu atas dipendekkan dari 80 ke 58 px. Ruang isi bertambah dan ukurannya sepadan dengan tab lain. Kolom isian tetap 16 px agar iPhone tidak memperbesar halaman sendiri saat mengetik. Tampilan desktop tidak berubah.

**Fitur tambahan (versi 1.13.0)** — Sketsa ke gambar kerja
- **Tombol baru di panel bidang.** Di Kalkulasi, pilih satu bidang lalu tekan *Sketsa berukuran (gambar kerja)*. Tombol *Gambar bentuk manual (kanvas)* yang lama tetap ada.
- **Cara pakai.** Unggah foto atau PDF sketsa yang ukurannya ditulis di tiap sisi, atau gambar langsung di tab *Gambar*. Gemini membaca titik dan angkanya, lalu aplikasi merakit bentuk dari angka tertulis. Angka yang kosong dihitung otomatis, ukuran bisa diedit di tabel *Ukuran sisi*, dan gambar kerja bisa diekspor ke PDF, PNG, atau DXF.
- **Dipakai di bidang.** Tombol *Pakai di bidang* di bawah mengubah bidang menjadi polygon (meter) dengan luas dari sketsa. Bentuk yang ukurannya bertentangan tidak bisa dipakai: tombolnya terkunci dan alasannya ditulis. Bila ada ukuran perkiraan, bidang tetap bisa dipakai tetapi catatannya mencantumkan itu. Sisi lengkung disimpan sebagai titik-titik pendek, dan bidang yang punya luas manual tidak diubah luas manualnya (peringatan ditampilkan).
- **Kunci Gemini** diambil dari Katalog › Pengaturan & Backup, jadi tidak perlu mengisi lagi. Model dipilih dari daftar yang sama, dan model yang tidak ada dilewati.
- Kodenya ada di `apps/sketsa/` (tool), `lib/sketsa-field.js` (konversi ke bidang), dan `shell-sketsa.js` (jembatan). Uji tool: `node --test test/sketsa/`.

**Perbaikan tampilan (versi 1.14.0)** — lembar Survei, hasil audit
- Kalkulasi: masalah ditulis di atas tabel ("perlu dicek: ...") dan sel yang salah diberi ikon, tidak hanya warna. Tabel memenuhi lebar kartu, header sejajar dengan isinya, kotak centang material punya area ketuk 44 px, dan tabel yang baru dibuat memberi petunjuk langkah berikutnya.
- Tombol *Sketsa berukuran* kini terlihat di atas tabel Kalkulasi (bekerja pada bidang yang dipilih).
- Aksesibilitas: pohon aksesibilitas Flutter diaktifkan, warna penanda luas manual digelapkan agar terbaca, dan em dash dihapus dari teks.
- Arah desain dan alasan tiap keputusan ada di **DESIGN.md**.

**Perbaikan (versi 1.15.0)** — sinkron, cadangan, Gemini
- **Pengaturan Gemini pindah ke Pengaturan utama** (menu kiri), satu tempat untuk Katalog dan tool sketsa. Di Katalog tinggal tombol yang membukanya.
- **Kunci Gemini milik akun.** Saat masuk, kunci tersimpan di akun dan ikut ke perangkat lain. Saat keluar, kunci dihapus dari perangkat (tetap ada di akun) dan kembali saat masuk lagi. Saat masuk dengan akun lain, kunci akun sebelumnya dihapus dan tidak pernah terunggah ke akun baru. Tanpa login, kunci hanya ada di perangkat itu.
- **Bug sinkron diperbaiki:** menghapus pengaturan tunggal (kunci Gemini, pengaturan Proyek, pengaturan Survei) di satu perangkat kini ikut terhapus di perangkat lain.
- **Bug cadangan diperbaiki:** memulihkan cadangan tidak lagi membuang catatan penggabungan sinkron, jadi perubahan dari perangkat lain setelah pemulihan tetap digabung otomatis, bukan masuk Konflik.
- Uji browser baru: `test/sync-scenarios.js` (perangkat baru, hapus, kunci Gemini, cadangan, keluar, ganti akun).

**Perbaikan (versi 1.15.1)** — kedalaman dari sketsa
- Angka bertanda minus yang ditulis di dalam bidang sketsa (mis. **-100**) dibaca sebagai kedalaman, juga tulisan seperti "kedalaman 60". Nilainya muncul di kolom *Kedalaman* pada bilah *Pakai di bidang* (satuan mengikuti satuan sketsa) dan bisa dikoreksi. Saat dipakai, kedalaman bidang diisi dalam meter sehingga volume ikut terhitung. Kolom kosong berarti kedalaman bidang tidak diubah.

**Perbaikan (versi 1.15.2)** — sketsa berukuran
- **Sketsa tersimpan.** Setelah *Pakai di bidang*, sketsa asli (angka dan sisinya) disimpan di bidang. Membuka bidang itu lagi menampilkan tombol *Buka sketsa tersimpan (gambar kerja)*, dan angkanya dimuat untuk diubah. Mengedit bentuk lewat kanvas menghapus sketsa tersimpan.
- **Gambar kerja jadi foto bidang.** Setiap *Pakai di bidang* membuat foto gambar kerja di bidang itu, terikat ke area dan bidangnya. Menerapkan lagi menggantinya, tidak menumpuk.
- **Tetap di menu Kalkulasi.** Setelah *Pakai di bidang*, survei kembali ke Kalkulasi, bukan Ringkasan.

**Perbaikan (versi 1.15.3)** — Kalkulasi
- Kolom **Area** lebih lebar (260 px). Nama area yang panjang sekarang terbaca utuh saat diketik. Lebarnya tetap bisa diubah dengan menyeret tepi kanan header.

**Baru (versi 1.16.0)**
- **Edit dan Hapus proyek langsung di kartu**, baik di Beranda maupun di daftar Proyek. Hapus meminta konfirmasi dengan menyebut nama proyek.
- **Laporan mingguan (PDF).** Di tab *Laporan* sebuah proyek: pilih rentang tanggal (bawaan 7 hari terakhir), lalu *Buat laporan PDF*. Isinya ringkasan, kendala (termasuk tugas terlambat), laporan harian dan foto-fotonya. Di dialog cetak pilih *Simpan sebagai PDF*.
- **Tabel Kalkulasi.** Angka tidak lagi dipotong dengan titik-titik (diperkecil agar muat), kolom Bidang dan Material lebih lebar, teks boleh dua baris dan lengkapnya muncul di tooltip. Mengetuk sel yang sudah terpilih langsung membuka isian (cocok untuk layar sentuh), dan kolom teks menerima huruf apa pun.
- **Sketsa, mode Gambar.** Tombol *Perbesar* membuat kanvas memenuhi layar (Esc atau *Kecilkan* untuk kembali). Ada pilihan *Pena* atau *Stabilo*, enam warna, dan tebal tipis, sedang, atau tebal. Stabilo tidak ikut dibaca AI.
- **AI tidak menebak ukuran.** Hanya angka yang tertulis di sketsa yang dipakai. Kotak dengan sisi kiri 120 dan atas 150 menjadi 150 × 120 (sisi lainnya dihitung dari bentuk tertutup, bertanda *). Sisi lain yang tidak bertulis ukuran ditandai ?, luas tidak dihitung, dan *Pakai di bidang* menolak sampai ukurannya diisi.
- **Kedalaman di gambar kerja.** Kedalaman (misalnya -100 di dalam bidang) kini dicetak di gambar kerja (layar, PNG, foto bidang) dan di kotak judul PDF, dalam satuan gambar dan meter.

**Tampilan (versi 1.16.1)** - Detail proyek
- Menu proyek kini di rel kiri, dikelompokkan menjadi *Tahap*, *Pelaksanaan*, dan *Arsip dan tim*. Di HP tetap strip bergulir di atas.
- Kartu *Langkah berikutnya* diberi judul, dan keterangan klien serta progres tidak lagi digabung titik tengah.
- Penawaran dibagi dua: kiri nilai, status, dan tombol keputusan; kanan rincian (nomor, nilai, tanggal, berlaku sampai, catatan). Lencana status memakai warna palet.

**Baru (versi 1.17.0)**
- **Foto area (sebelum dan sesudah).** Menu baru di kelompok *Pelaksanaan*. Foto sebelum diambil dari survei yang tertaut, per area (gambar kerja sketsa tidak ikut). Foto sesudah ditambahkan per area di sini. Laporan mingguan menampilkan bagian *Sebelum dan sesudah* untuk area yang punya foto sesudah pada rentang tanggalnya.
- **Template proyek.** Tombol *Simpan sebagai template* di atas proyek menyimpan urutan tugas, SOP, dan item RAB, tanpa nama orang, tanggal, dan progres. Saat *+ Proyek baru*, pilih template-nya. Item RAB template tidak langsung masuk RAB (agar tahap tidak melompat); di tab RAB muncul tombol *Pakai item template*. Template tersinkron antar perangkat dan bisa dihapus di Pengaturan Proyek.
- **Riwayat harga Katalog.** Setiap kali harga atau upah material, atau harga tanaman, diubah, nilai lamanya dicatat (20 terakhir). Kartu material dan detail tanaman menampilkan perubahan terakhir, misalnya *Naik dari Rp 90.000 (+11,1%)*. Daftar lengkapnya ada di formulir edit material. Mengisi harga pertama kali tidak dihitung sebagai perubahan.

**Baru (versi 1.18.0)**
- **Tema gelap.** Pengaturan › Tampilan: Terang, Gelap, atau Ikuti perangkat. Berlaku untuk semua menu (Beranda, Proyek, Katalog, Survei, Sketsa) dan langsung berganti tanpa memuat ulang. Pilihan disimpan per perangkat, tidak ikut sinkron, jadi HP lapangan bisa terang sementara komputer kantor gelap.
- Kertas sketsa, gambar kerja, dan PDF tetap putih di tema gelap karena itu dokumen cetak.
- Di dalam Gastudio, sakelar "Mode gelap" milik Survei disembunyikan karena tema diatur dari Pengaturan utama.

**Baru (versi 1.19.0)**
- **Kurva S.** Di tab *Opname* setiap proyek: garis rencana (putus-putus) dari tanggal mulai dan selesai tugas yang terkait ke item RAB, dan garis realisasi dari progres terbobot. Di atasnya tertulis apakah proyek sesuai rencana, lebih cepat, atau tertinggal berapa poin. Item RAB tanpa tugas bertanggal dianggap tersebar sepanjang proyek. Realisasi mulai tercatat sejak versi ini, setiap kali progres berubah; arahkan kursor ke kurva untuk melihat angka per tanggal, atau buka *Lihat sebagai tabel*.
- **Cari cepat.** Tekan Ctrl+K (Cmd+K di Mac) dari menu mana pun, atau tombol *Cari* di menu samping dan Beranda. Mencari proyek, survei, tanaman, dan material sekaligus; Enter membuka hasil pertama.
- Pemisah titik tengah di keterangan diganti koma sesuai DESIGN.md, termasuk di PDF dan Excel Survei.

**Baru (versi 1.27.0)** jadwal tukang:

- **Jadwal tukang.** Di Proyek, tab *Jadwal tukang*: siapa bekerja di mana selama 7 hari, dari semua proyek. Tukang yang dijadwalkan di dua proyek pada hari yang sama ditandai *Bentrok*. Nama, tanggal, dan jam mulai diambil dari tugas di *Papan*. Beberapa tukang dalam satu tugas dipisah dengan koma.
- **Pesan WhatsApp terjadwal.** Isi nomor tukang sekali, lalu tekan *Kirim WhatsApp*: pesannya sudah terisi tanggal, jam, pekerjaan, dan lokasi. Di WhatsApp, tahan tombol kirim lalu pilih waktunya. Pilihan ini berasal dari WhatsApp dan belum tentu ada di semua HP atau di WhatsApp Business. Bila belum ada, kirim pesannya langsung.
- **Status.** Setelah tombol ditekan, tukang ditandai *Sudah dikabari*. Aplikasi tidak bisa memeriksa apakah pesannya benar terkirim, jadi ubah statusnya bila batal. Tandai *Bisa* atau *Tidak bisa* sesuai balasannya. Bila tanggal atau jam berubah, aplikasi meminta tukang dikabari ulang. Pesan lama yang masih terjadwal harus dihapus sendiri di WhatsApp.
- **Alarm.** *Ke kalender* membuat berkas untuk kalender HP, dengan pengingat sehari dan satu jam sebelum mulai. Bila jadwal berubah, buat lagi berkasnya. Bila acara lama masih ada di kalender, hapus sendiri.
- **Beranda** menampilkan tukang yang mulai hari ini dan besok beserta statusnya.
- **Pengumuman.** Tulis satu pesan, buka WhatsApp, lalu pilih grup tukang.

**Baru (versi 1.26.0)** template dokumen:

- **Dua template PDF:** Studio (kepala hijau, ringkas) dan Surat resmi (kop surat). Pilih sebelum membuat PDF di Proyek atau di Survei > Ekspor. Pilihan terakhir diingat. Berita acara memakai Surat resmi kecuali Anda menggantinya.
- **Identitas usaha:** isi nama, alamat, dan logo sekali di Pengaturan. Dipakai semua PDF Proyek dan Survei. Bila nama usaha kosong, dokumen memakai Gastudio Project.
- **Penawaran Survei untuk klien:** overhead dan profit sudah masuk harga satuan, jadi tidak tampil sebagai baris sendiri. Total tidak berubah. File Excel tetap menampilkan rinciannya, jadi pakai Excel untuk internal.

**Baru (versi 1.25.2)** perbaikan hasil PDF dan WhatsApp:

- **Teks WhatsApp Proyek:** angka memakai format Indonesia (42,56), tanggal memakai tahun, dan pengirim memakai nama usaha Anda. Baris selisih penawaran di RAB kini tertulis "Penyesuaian harga", tanpa menyebut overhead dan profit.
- **Laporan mingguan:** periode memakai tahun dan mencantumkan penyusun. Persentase di berita acara memakai koma.
- **PDF Survei:** nama lama LANDSPACE diganti nama usaha atau Gastudio Project, data kosong ditulis "-", kolom tanda tangan tidak terpisah halaman, dan ukuran file dengan foto jauh lebih kecil sehingga ringan dikirim.
- **Ekspor Survei di browser:** ada tombol **Simpan PDF** dan **Simpan Excel**.

**Baru (versi 1.25.1)** perbaikan:

- Proyek, tab RAB: sebelumnya hanya menampilkan tulisan "undefined" (sejak versi 1.17.0). Sekarang daftar item dan formulirnya tampil lagi.
- Tugas "Terlambat" dan tanggal bawaan laporan serta dokumen mengikuti tanggal setempat. Sebelumnya sebelum pukul 07.00 WIB masih dihitung tanggal kemarin.
- Pulihkan dari file: file JSON yang bukan cadangan (misalnya daftar kosong) ditolak, tidak lagi mengganti katalog tanaman.
- Hemat ruang: foto yang sudah dikecilkan tidak bisa tertimpa lagi oleh lembar survei yang sedang terbuka.
- Pengaturan Proyek: kotak pilihan warna tampil utuh.

**Baru (versi 1.25.0): Kalkulasi lebih rapi**
- **Per area.** Setiap area punya baris judul berisi luas, volume, tombol tambah bidang, dan menu. Tekan panahnya untuk melipat.
- **Isi yang kosong.** Ringkasan di atas tabel menunjukkan luas, volume, dan jumlah bidang terisi. Tombolnya langsung membuka sel ukuran yang masih kosong. *Belum diisi* berwarna kuning, merah hanya untuk angka yang salah.
- **Tampilan.** Pilih *Ukuran*, *Material*, atau *Lengkap*. Di *Baris dan kolom*, atur kerapatan baris dan kolom yang tampil. Kolom Bidang tetap terlihat saat tabel digeser ke samping. Pilihan ini diingat di perangkat itu saja.
- **Panel bidang.** Tarik batasnya untuk mengubah lebar, atau tekan *Tutup panel*. Ukuran dan hasil ada di atas, material di bawahnya. Ketuk foto untuk memperbesar. Urutan isian ini juga berlaku di HP.
- *Sketsa berukuran*, *Impor Excel*, dan *Presisi angka* pindah ke *Lainnya*. Salin, tempel, dan hapus muncul setelah sel dipilih.
- **Perbaikan.** Enter sekarang menyimpan angka yang baru diketik. Dulu angkanya terhapus. Ketikan cepat juga tidak hilang lagi, dan Tab pindah ke sel berikutnya.

**Baru (versi 1.24.0): kirim ke Gemini tanpa kunci API**
- Di *Foto area*, bagian *Pakai akun Gemini Anda, tanpa kunci API*. Di HP, *Kirim ke Gemini* membagikan foto dan perintah ke aplikasi Gemini. Di komputer, *Salin perintah dan buka Gemini* lalu *Salin foto*, dan tempel keduanya di Gemini.
- Setelah gambar jadi, salin gambarnya di Gemini lalu tekan *Tempel hasil*. Browser akan meminta izin membaca papan klip pada kali pertama. Bila tidak bisa, simpan gambarnya lalu *Unggah hasil*.

**Baru (versi 1.23.0): nama dan logo baru**
- Aplikasi sekarang bernama **Gastudio Project** dengan logo gastudio di latar hijau tua. Data dan file cadangan lama tetap bisa dipakai. Aplikasi yang sudah terpasang di HP mungkin perlu dipasang ulang agar ikon dan namanya berganti.
- Bila login gagal padahal internet lancar, buka supabase.com lalu aktifkan lagi proyeknya (paket gratis dijeda bila lama tidak dipakai).

**Baru (versi 1.22.0): penawaran, penagihan, laba, dan perawatan**
- **Hitung bibit.** Tombol di tab *Survei* dan *RAB*: luas bidang survei dibagi jarak tanam di Katalog, ditambah cadangan. Selama penawaran belum disetujui, hasilnya masuk ke RAB survei supaya ikut ke penawaran; sesudahnya langsung ke RAB proyek.
- **Usulan visual tanpa kunci API.** Di *Foto area*, buka *Tanpa kunci API: buat di aplikasi Gemini*: salin perintah, unduh foto, buat gambarnya di aplikasi Gemini milik Anda, lalu unggah hasilnya. Gambar itu ikut tercetak di PDF klien.
- **Lembar presentasi.** Tombol di tab *Penawaran*: foto sekarang, usulan visual terakhir tiap area, lingkup pekerjaan, nilai penawaran, dan termin dalam satu PDF. Harga per item tidak ditampilkan.
- **Termin pembayaran.** Di tab *Opname*, pilih 30/40/30 atau 50/50 lalu ubah sesuai kesepakatan. *Tagih* aktif saat penawaran disetujui dan progresnya tercapai. Nilai termin yang belum ditagih dihitung dari sisa kontrak, jadi tagihan lama dan tambah kurang ikut diperhitungkan.
- **Berita acara (PDF).** Di tab *Opname*: volume terpasang, progres, nilai, dan kolom tanda tangan dua pihak.
- **Pengingat di Beranda.** Penawaran belum dijawab 3 hari atau lewat masa berlaku, tugas terlambat, tagihan mendekati atau lewat jatuh tempo, kunjungan perawatan, dan garansi yang akan berakhir. Muncul saat aplikasi dibuka, bukan notifikasi HP. Tagihan lama belum punya tanggal jatuh tempo; isi lewat *Edit* di Catatan tagihan.
- **Laba.** Tab *Laba* tiap proyek dan tabel ringkas di daftar Proyek. Agar benar, isi *Harga beli satuan* di setiap surat jalan (tab *Material*) dan catat transport atau sewa alat sebagai *Biaya lain* di Catatan tagihan. Pengiriman tanpa harga beli diberi peringatan.
- **Belanja sisa per pemasok.** Di tab *Material*: kebutuhan RAB dikurangi yang sudah terkirim, siap dikirim lewat WhatsApp. Item yang tidak perlu dibeli bisa ditandai *Bukan belanja*.
- **Perawatan.** Tab baru setelah serah terima: jadwal kunjungan, masa garansi, serta tanaman mati dan siapa yang menanggung biayanya.

**Perbaikan (versi 1.21.1): usulan visual**
- Usulan visual tidak lagi langsung menyebut kunci "tidak valid" bila Google hanya menolak satu model gambar. Aplikasi kini menanyakan model gambar yang tersedia untuk kunci Anda, mencoba satu per satu, dan menampilkan pesan asli dari Google bila semuanya gagal.
- Bila pesannya "belum punya akses ke model pembuat gambar" atau soal kuota, kunci Anda benar tetapi proyek Google-nya belum bisa membuat gambar: aktifkan billing di Google AI Studio untuk proyek kunci itu.

**Baru (versi 1.21.0): usulan visual dengan AI**
- Di Proyek, menu *Foto area*: setiap area yang punya foto survei mendapat bagian *Usulan visual (AI)*. Pilih foto dasar, gaya taman (boleh bebas), tulis ide singkat (misal "kolam kecil, jalan setapak batu"), lalu *Buat usulan*. Gemini menggambar taman setelah jadi di atas foto itu, dengan bangunan dan sudut kamera tetap. Butuh 10 sampai 40 detik dan internet.
- *Cetak usulan visual untuk klien (PDF)* menyusun foto sekarang dan usulannya berdampingan per area, dengan catatan bahwa gambar ini gambaran AI.
- Memakai kunci Gemini yang sama di Pengaturan. Pembuatan gambar bisa dikenai biaya atau kuota terpisah dari pengenalan tanaman; cek kuota kunci Anda di Google AI Studio.

**Baru (versi 1.20.0): bantuan survei lapangan**
- **Sesi foto.** Tombol *Sesi foto* di menu Foto. Lembarnya tetap terbuka: pilih area, lalu ambil foto per sudut yang disarankan (pintu masuk, kiri, kanan, arah sebaliknya, detail). Setiap foto langsung masuk area itu dan dikompres. *Foto bebas* untuk sudut lain. Ringkasan menampilkan "sudut foto x/5" per area.
- **Lokasi GPS.** Di Ringkasan, *Ambil lokasi sekarang* menyimpan titik GPS perangkat; *Buka di Maps* membukanya. Lokasi ikut tercetak di PDF. Izinkan akses lokasi saat diminta. Alamat tidak diisi otomatis.
- **Daftar periksa per area.** Ketuk nama area di Ringkasan. Delapan hal yang sering terlupa (akses, air, listrik, buangan, kondisi tanah, pipa atau kabel, kemiringan, tanda eksisting), masing-masing dengan catatan singkat. Ikut tercetak di PDF.
- **Tanaman dan benda eksisting.** Alat *Eksisting* di editor foto: ketuk pohon atau benda, beri nama, lalu pilih *Pertahankan* atau *Bongkar*. Yang dibongkar otomatis menjadi item RAB *Bongkar dan angkut*, dengan volume sesuai jumlah tanda.
- **Dikte suara.** Ikon mikrofon di kolom catatan. Bicara dalam bahasa Indonesia; teksnya ditambahkan ke kolom dan tetap bisa diedit. Perlu izin mikrofon, dan hanya tersedia di browser yang mendukung pengenalan suara.

Tahap proyek dihitung otomatis dari data ini. Saran pengembangan ada di **SARAN-PENGEMBANGAN.md**.

**Keuangan sudah dilepas sejak versi 1.4.0.** Data keuangan lama tidak dihapus: tetap ada di perangkat, ikut file cadangan, dan tetap ada di Supabase.

## Survei (LANDSPACE)
- Data Survei tersimpan di perangkat seperti modul lain (IndexedDB) dan **ikut sinkron** lewat login Supabase yang sama (koleksi `ls:p` proyek, `ls:photo` foto, `ls:cfg` pengaturan). Tidak ada tabel atau kunci terpisah.
- Survei dibuka dari **Proyek › tab Survei**, tidak lagi ada di menu utama, dan langsung menampilkan lembar milik proyek itu.
- Menu lembar survei ada di bagian atas (Ringkasan, Foto, Kalkulasi, RAB, Ekspor) karena menu utama sudah ada di samping atau bawah.
- Foto Survei dikompres (JPEG 85%, maks. 2.560 px) sebelum disimpan. Menghapus proyek Survei ikut menghapus fotonya yang tidak dipakai proyek lain. Menghapus satu foto dari proyek belum membersihkan file fotonya (menyisakan ruang terpakai).
- Survei pertama kali dibuka butuh internet (bundelnya ±10 MB, lalu tersimpan untuk offline).
- Sumber Flutter: `landspace-flutter-source.zip` (bukan bagian dari folder ini). Build ulang: `flutter build web --release --pwa-strategy=none`, lalu salin isi `build/web` ke `apps/survei/` dan naikkan `SURVEI` di `sw.js`. Di Windows tanpa Developer Mode, bangun dari salinan yang folder `windows`, `macos`, `ios`, dan `android`-nya dihapus.
- Rumus volume dan RAB Survei disalin ke `lib/survei-calc.js`. Bila Survei dibangun ulang dengan rumus baru, perbarui file itu dan jalankan `node test/survei-calc.test.js`.
- Belum terhubung: Survei belum memakai harga Katalog.

## Yang terhubung antar modul
1. **Survei → Penawaran → RAB.** Lihat Alur kerja di atas.
2. **Katalog → RAB proyek.** Di Proyek › RAB klik **+ Dari katalog Tanaman**. Pilih tanaman/material dan jumlah, atau impor seluruh RAB dari katalog. Harga satuan sudah termasuk waste; upah tukang katalog menjadi tarif tukang per satuan.

## Cara menayangkan (wajib https agar bisa dipasang)
Pilih salah satu (semua gratis). Unggah **isi folder ini** (bukan zip-nya):
- **GitHub Pages**: buat repository, unggah semua file, Settings › Pages › Deploy from branch › `main` / root. Alamat: `https://username.github.io/nama-repo/`.
- **Netlify**: buka app.netlify.com/drop lalu seret folder ini.
- **Cloudflare Pages**: Create project › Direct Upload › unggah folder.

Uji lokal di komputer: klik dua kali `jalankan-lokal.command` (Mac) atau jalankan `python3 -m http.server 8080` di folder ini, lalu buka http://localhost:8080.

## Memasang di perangkat
- **iPhone / iPad (Safari):** Bagikan › *Tambahkan ke Layar Utama*.
- **Android (Chrome):** menu ⋮ › *Instal aplikasi*.
- **Windows (aplikasi sendiri):** jalankan *Pasang Gastudio Project 1.0.0.exe*. Ikonnya muncul di desktop dan menu Start. Windows mungkin menampilkan *Windows protected your PC* karena installer belum bertanda tangan digital: pilih *More info*, lalu *Run anyway*. Pembukaan pertama butuh internet.
  - Data di browser tidak ikut pindah sendiri. Bila memakai sinkron, cukup masuk dengan akun yang sama. Bila tidak, buat cadangan di browser, lalu pulihkan di aplikasi ini.
  - Dokumen klien langsung disimpan sebagai PDF. Dikte suara hanya ada di versi browser Chrome.
- **Mac:** Safari 17+ › Berkas › *Tambahkan ke Dock*; Chrome/Edge › ikon pasang di bilah alamat.
- **Website:** cukup buka alamatnya di browser mana pun.

## Data & cadangan — penting
- Data tersimpan **di perangkat** (IndexedDB) sehingga bisa dipakai offline. Agar Mac, Android, iPhone, dan iPad saling terhubung, aktifkan **Sinkron antar perangkat** (Supabase gratis): lihat **SINKRON.md** dan `sync-setup.sql`.
- Tanpa sinkron, pindah perangkat lewat **Pengaturan › Unduh cadangan** lalu **Pulihkan dari file**.
- Buat cadangan rutin (Beranda mengingatkan setelah 14 hari). Di iPhone/iPad, pasang ke layar utama agar Safari tidak membersihkan data.
- **Memindahkan data aplikasi lama:** Pengaturan › *Pulihkan dari file* mengenali cadangan lama otomatis:
  - Taman Kerja: Pengaturan › Cadangan data › *Buat cadangan*, simpan teksnya ke file `.json`/`.txt`.
  - PlantBase: Ekspor Backup JSON.
  - Sepran: Data & Backup › Backup.
  Memulihkan satu cadangan lama hanya mengganti modul terkait.
- Bila aplikasi lama pernah dibuka di domain yang sama (mis. sama-sama `username.github.io`), data tanaman/proyek lama terbaca otomatis saat pertama dibuka.

## Catatan
- Foto & dokumen kini disimpan di IndexedDB (bukan localStorage 5 MB), jadi jauh lebih lega. Dokumen proyek maks 4 MB per file.
- Taman Kerja versi aslinya punya sinkron tim di dalam Claude; di sini sinkron antar perangkat dilakukan lewat Supabase (satu akun yang sama di semua perangkat). PlantBase tetap punya opsi cloud (Supabase) di pengaturannya bila Anda memakainya.
- Pembaruan: naikkan `VERSION` di `sw.js` dan `APP_VERSION` di `shell-core.js` setiap mengubah file, lalu unggah ulang. Pengguna melihat tombol *Perbarui*.

## Struktur
```
index.html  shell-core.js  shell-pages.js  shell-bridge.js  shell-sync.js  shell-login.js  shell-sketsa.js  shell-gemini.js  shell.css
sync-setup.sql  SINKRON.md  ONEDRIVE.md
shell-onedrive.js  shell-space.js
manifest.webmanifest  sw.js  icons/  config.js  shell-gdrive.js  GOOGLE-DRIVE.md
lib/ (kv.js, common.js, survei-calc.js, sync-merge.js, proyek-logic.js, gemini-plant.js, katalog-logic.js, gdrive-backup.js, login-logic.js, sketsa-field.js, embed.css, xlsx)
apps/ proyek.html  proyek-fitur.js  tanaman.html  sketsa/ (tool sketsa)  survei/ (aplikasi Flutter web)
test/ survei-calc, sync-merge, proyek-logic, gemini-plant, katalog-logic, login-logic, sketsa-field, gdrive-backup (*.test.js, jalankan dengan node)  sync-two-devices.js dan sync-scenarios.js (uji browser, hanya localhost)
```

- **Cadangan OneDrive** dan hemat ruang otomatis: lihat **ONEDRIVE.md**.
