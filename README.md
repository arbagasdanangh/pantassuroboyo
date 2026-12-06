# Monitoring Proyek Rumah Pompa & Drainase Surabaya

- `api/auth.js`: login/logout
- `api/proyek.js`: GET/PUT data proyek
- `data/proyek.json`: data awal/fallback
- `assets/`: CSS dan helper JS
- `admin.html`: panel admin
- `index.html`: situs publik

## Vercel Blob OIDC
Project menggunakan `@vercel/blob` terbaru. Pada Blob store yang sudah di-upgrade ke OIDC, Vercel Functions mendapatkan autentikasi OIDC berumur pendek secara otomatis; tidak perlu menyimpan long-lived `BLOB_READ_WRITE_TOKEN`.

Set Environment Variables: `ADMIN_USER`, `ADMIN_PASSWORD`, `SESSION_SECRET`. Hubungkan Blob store ke project dan deploy ulang.

## Fitur (v3)
**Publik** — pengukur "permukaan air" progres keseluruhan, tema terang/gelap, peta dengan cluster & mode satelit, tab Statistik (sebaran status, progres per kecamatan, proyek paling tertinggal), urutkan daftar, grafik riwayat progres, sisa hari ke target, catatan lapangan, tautan langsung per proyek (`/#p3`), bagikan ke WhatsApp.

**Admin** — ubah progres cepat langsung di tabel (riwayat tercatat otomatis), catatan lapangan, pilih lokasi lewat klik peta, pengingat jatuh tempo 30 hari, peringatan perubahan belum disimpan, tema gelap.

**Data contoh:** `data/contoh-proyek.json` — impor lewat Admin → Daftar Proyek → Impor (JSON), lalu Simpan ke Server.

## Tambahan (v3.1)
**Publik** — animasi pembuka (tangki terisi, angka berhitung naik), "Pembaruan Terbaru" di tab Statistik, urutkan **Terdekat dari saya** (tombol Lokasi Saya, jarak tampil di daftar), unduh **CSV** dan **Cetak** laporan sesuai filter, foto lokasi proyek, dan bisa **dipasang sebagai aplikasi** (PWA) serta tetap terbuka saat offline dengan data terakhir.

**Admin** — **Laporan Ringkas** siap salin/kirim WhatsApp di dashboard, tombol **Duplikat** proyek, kolom **Foto lokasi** (tautan https).

Catatan: ikon PWA berupa SVG sederhana (`icon.svg`); ganti dengan logo resmi bila ada.

## v3.2 — perbaikan
Halaman publik tidak lagi kosong bila plugin cluster/Leaflet dari CDN gagal dimuat: data (statistik, daftar, grafik) dimuat lebih dulu, peta menjadi komponen opsional dengan pesan galat dan fallback tanpa cluster. Service worker kini memakai jaringan-dulu untuk file sendiri agar JS/CSS lama tidak tercampur dengan versi baru.

## v3.3
**Perbaikan** — peta dibangun bertahap (gagal satu bagian tidak mematikan yang lain), memuat ulang Leaflet/cluster dari CDN cadangan (jsDelivr, unpkg) bila CDN utama gagal, dan menampilkan penyebab galat di kotak peta. Klik pada "Paling Tertinggal" dan "Kinerja Pelaksana" tidak lagi error. Service worker tidak pernah menyimpan respons CDN yang gagal.

**Publik** — ★ Pantau proyek (tersimpan di perangkat) + filter Pantauan, kartu Per Jenis Proyek, Kinerja Pelaksana, pintasan `/` untuk mencari.
**Admin** — grafik Tren Progres Rata-rata, filter status tabel, urut kolom (klik judul kolom), edit cepat progres tanpa tabel melompat.


## Versi 3.4 — Perbaikan basemap Leaflet
Basemap jalanan diganti dari CARTO ke OpenStreetMap standar karena endpoint CARTO pada versi sebelumnya menampilkan `API KEY REQUIRED`. Peta tidak lagi bergantung pada API key CARTO. Mode Satelit tetap menggunakan Esri. Versi cache service worker dinaikkan agar browser mengambil aset terbaru.

## Versi 3.5 — Multi-admin & Superuser
**Peran**
- **Superuser** — satu akun, dari Environment Variable `ADMIN_USER` / `ADMIN_PASSWORD` (tidak berubah dari sebelumnya). Dapat mengelola semua proyek, **membuat/mengubah/menonaktifkan/menghapus akun admin**, mereset password admin, dan melihat **Log Aktivitas**.
- **Admin** — dibuat oleh superuser lewat menu **Kelola Admin**. Dapat mengelola proyek dan mengganti password sendiri (menu **Akun Saya**).

**Wilayah kerja** — tiap admin dapat dibatasi ke kecamatan tertentu (tanpa centang = semua kecamatan). Pembatasan diberlakukan **di server**, bukan hanya di tampilan: perubahan pada proyek di luar wilayah diabaikan, proyek tidak bisa dipindahkan ke luar wilayah, dan ID yang bentrok diganti otomatis.

**Keamanan** — password admin disimpan sebagai hash scrypt + salt (tidak pernah disimpan polos). Sesi 8 jam, cookie HttpOnly + SameSite=Strict. Akun yang dinonaktifkan/dihapus kehilangan akses ≤ 15 detik. Password awal/reset hanya ditampilkan sekali. Waktu respons login seragam agar username tidak bisa ditebak.

**Log Aktivitas** — setiap simpan proyek dan setiap perubahan akun dicatat (siapa, kapan, apa; 300 terakhir). Rincian misalnya "Ubah progres X: 40% → 55%".

**Data diperbarui** — server menandai proyek yang berubah; halaman publik menampilkan "Data diperbarui …" (hero dan detail proyek). Penanda dihitung server sehingga tidak bisa dipalsukan.

**Penyimpanan** — akun di `admins.json` dan log di `log.json` pada Vercel Blob (privat), sama seperti `proyek.json`. Secara lokal tanpa Blob, disimpan di `data/_runtime/` (diabaikan git).

**Setelah deploy:** tidak ada Environment Variable baru. Login superuser seperti biasa, buka **Kelola Admin → Tambah Admin**.

## Versi 3.6 — Tampilan responsif & fitur baru
**Tampilan publik dibangun ulang tanpa Bootstrap** (`assets/pub.css`, lebih ringan & cocok offline). Admin tetap memakai Bootstrap.
- **Ponsel (<900px):** navigasi bawah (Beranda · Peta · Daftar · Statistik), peta layar penuh, panel filter yang bisa dibuka-tutup, detail proyek sebagai *lembar geser* dari bawah, kartu statistik yang bisa digeser.
- **Tablet:** statistik grid 3 kolom, aksi cepat berdampingan.
- **Desktop:** peta dan panel Daftar/Detail setinggi sama; toolbar dua baris; hero lebih padat agar peta langsung terlihat.
- **Mode gelap** juga untuk peta (tile OSM digelapkan; mode satelit tidak berubah). Target sentuh ≥ 40px, fokus keyboard terlihat, `prefers-reduced-motion` dihormati, skeleton saat memuat.
- **Admin:** tabel proyek & akun menjadi kartu di ponsel, modal penuh layar di ponsel.

**Fitur baru**
- **Filter yang bisa dibagikan:** seluruh pencarian/filter/urutan tersimpan di URL (`/?s=terlambat&j=Drainase&k=Gubeng`); tombol *Bagikan* menyalinnya. Klik chip status yang aktif untuk menghapus filter.
- **Mode Layar Besar** (ikon layar penuh di header, desktop): presentasi otomatis untuk ruang monitoring — memutar proyek yang belum selesai tiap 9 detik di layar penuh. Keluar dengan Esc atau tombol ✕.
- **Bandingkan proyek:** pilih 2–3 proyek (tombol *Bandingkan* di detail), lalu lihat tabel perbandingan berdampingan.
- **Beranda ponsel:** aksi cepat ("Buka peta", "N proyek terlambat") dan daftar proyek paling tertinggal.

## Versi 3.7 — Pengunjung, pasang aplikasi, foto lokasi
**Penghitung pengunjung** (`api/visit.js`) — footer halaman publik menampilkan *online* (aktif ≤ 2 menit), *pengunjung hari ini* (WIB), dan *total pengunjung*. Pengunjung dihitung per peramban (ID acak di localStorage); bot/crawler diabaikan. Admin melihat ringkasan + grafik 14 hari di Dashboard. Data di `visits.json` (Blob privat). Catatan: tiap pengunjung aktif mengirim satu denyut per ±60 detik, yang berarti satu tulis ke Blob; untuk trafik sangat tinggi pertimbangkan Redis/KV.

**Pasang sebagai aplikasi (PWA)** — banner “Pasang … di layar utama” + tombol ⬇ di header. Android/Chrome/Edge: tombol *Pasang* membuka dialog pemasangan. iPhone/iPad: banner menampilkan petunjuk *Bagikan → Tambah ke Layar Utama*. Banner tidak muncul bila sudah terpasang; bila ditutup, muncul lagi setelah 7 hari. Ditambahkan ikon PNG (`icons/`), manifest lengkap, dan cache service worker `pantas-v3-7`. Situs harus diakses lewat HTTPS (otomatis di Vercel).

**Foto lokasi unggahan admin** (`api/foto.js`) — di Admin → Edit Proyek → *Tambah foto* (maks. 8/proyek, bisa langsung dari kamera ponsel). Foto dikompres di peramban (maks. 1600 px, JPEG), diberi keterangan opsional, dan disimpan di Vercel Blob privat; publik melihatnya lewat `/api/foto?f=…`. Di detail proyek tampil galeri + thumbnail, ketuk untuk layar penuh (geser / panah keyboard). Foto yang dihapus dari proyek otomatis dibuang dari Blob saat *Simpan ke Server*. Admin berwilayah tetap hanya bisa mengubah proyek di kecamatannya. Tautan foto eksternal (`foto`) tetap didukung.

**Setelah deploy:** tidak ada Environment Variable baru. Muat ulang situs dua kali agar service worker baru aktif.

## Versi 3.8 — Tur demo & panduan
- **Tur demo interaktif** (`assets/tour.js`): sorotan + kartu penjelasan 11 langkah di halaman publik (beranda, status, cari, filter, peta, daftar, detail & foto, statistik) dan 12 langkah di admin (menu, dashboard, pengunjung, tambah/edit + foto, impor/ekspor, simpan, kelola admin). Tampil otomatis sekali pada kunjungan pertama (tidak mengganggu tautan bersama/filter), bisa diulang lewat tombol **?** (publik) atau menu **Tur Panduan** (admin). Navigasi: tombol, ← →, Esc.
- **Panduan (tombol ?)**: tentang aplikasi, arti status (aturan sama dengan perhitungan sistem: terlambat bila tertinggal ≥ 5 poin), istilah rumah pompa/drainase, tanya jawab, pintasan keyboard.
- **Mode demo** (`/?demo=1`): memakai `data/contoh-proyek.json`, tidak menghitung pengunjung dan tidak mengubah data asli. Berguna untuk presentasi atau saat data proyek masih kosong.
- **Legenda warna penanda** di peta.

## Versi 3.9 — Datatable & hapus data
**Admin → Daftar Proyek** kini berupa datatable: pencarian, filter status/jenis/kecamatan, urut kolom, **paginasi** dengan pilihan 10/25/50/100 baris (diingat di peramban), info "Menampilkan x–y dari z", serta **kotak centang** untuk memilih beberapa proyek (*Pilih semua hasil filter*).
- **Hapus terpilih** — menghapus proyek yang dicentang dari daftar; berlaku setelah *Simpan ke Server*.
- **Hapus Semua Data** — untuk salah entri massal. Wajib mengetik `HAPUS`, mengunduh **cadangan JSON** otomatis, lalu menghapus langsung di server (termasuk foto lokasi). Bila gagal, data dikembalikan di layar. Admin berwilayah hanya menghapus data di wilayahnya. Cadangan dapat dipulihkan lewat **Impor**.
- Pengaman server: permintaan simpan dengan daftar kosong ditolak kecuali dari tombol Hapus Semua, sehingga data tidak terhapus tak sengaja (mis. saat gagal memuat data).

## v3.6 — Tampilan & fitur baru (publik)
**Tampilan** — header kaca (blur), hero bergradasi, kartu lebih lembut dengan bayangan saat disorot, navigasi bawah kaca, animasi muncul saat gulir (menghormati preferensi kurangi gerak).
**Fitur** — Ringkasan cerdas di Beranda, **Tenggat Terdekat**, **Pantauan Saya** (proyek berbintang), **Perkiraan selesai** di detail proyek (dari kecepatan riwayat progres, dibandingkan dengan target), **pencarian cepat Ctrl/⌘+K**, tombol kembali ke atas.
File baru: `assets/pub-plus.css`, `assets/pub-plus.js` (dimuat setelah file lama; hapus dua baris di `index.html` untuk menonaktifkan).

## v3.7
**Publik** — widget **Kecamatan Saya** (pilihan tersimpan di perangkat), tombol **Laporkan kendala / beri masukan** di detail proyek (WhatsApp; isi nomor tujuan dengan `window.PANTAS_WA='62812xxxx'` sebelum `pub-plus.js`, kosong = pengguna memilih kontak), tombol **ukuran teks** (ketuk) dan **kontras tinggi** (tekan lama) di header.
**Admin** — **Pemeriksa Kualitas Data** di Dashboard (koordinat, foto, target, data usang >30 hari, progres turun dari riwayat, catatan, nilai kontrak) dengan skor kelengkapan dan tombol langsung ke formulir; **Ctrl/⌘+S** simpan ke server; **Ctrl/⌘+K** palet cari proyek & menu. File: `assets/admin-plus.js|css`.

## v3.8
**Publik** — penanda **perubahan baru** pada Pantauan Saya (+N% sejak Anda terakhir membuka proyek), **Paling Cepat dari Rencana**, **Bagikan ringkasan kecamatan** ke WhatsApp, **catatan pribadi** per proyek (tersimpan di perangkat), **pencarian suara** (mikrofon di kotak cari, bila peramban mendukung), dan **Arti Istilah** (ikon buku di header).
**Admin** — **draf otomatis** (perubahan belum disimpan dipulihkan bila tab tertutup/macet) dan **ringkasan sebelum simpan** (berapa proyek diubah/ditambah/dihapus).

## v3.10
**Publik** — **Prakiraan hujan 3 hari** di lokasi tiap proyek (Open-Meteo, tanpa API key; peringatan bila ≥20 mm sedang / ≥50 mm lebat), **Bagikan kartu progres** (gambar PNG 1080×1080 lewat menu bagikan ponsel, atau diunduh di desktop), **Progres tertimbang nilai kontrak** dan grafik **jumlah proyek jatuh tempo per bulan** di Beranda. File: `assets/pub-more.js|css`; hapus dua baris di `index.html` untuk menonaktifkan. Cache service worker `pantas-v3-12`; permintaan cuaca tidak pernah di-cache.

## v3.11
**Publik** — **Kode QR proyek** di detail (tautan langsung `/#pN`, bisa dicetak untuk papan proyek; pustaka QR dimuat dari CDN saat dibuka, dengan cadangan jsDelivr). **Admin** — **Aksi massal** untuk proyek yang dicentang di Daftar Proyek: ubah target, ubah pelaksana, tambah catatan, atau tandai selesai (riwayat tercatat otomatis; berlaku setelah *Simpan ke Server*, tetap dibatasi wilayah admin).

## v3.12
**Publik** — **Tanya Pantas**, asisten tanya-jawab (tombol kuning di kiri bawah). Berjalan sepenuhnya di peramban dari data proyek, tanpa server, API key, atau biaya. Memahami pertanyaan seperti "proyek terlambat di Gubeng", "tenggat terdekat", "paling tertinggal rumah pompa", "total nilai kontrak drainase", "ringkasan", "pelaksana", "proyek terdekat dari saya" (izin lokasi), serta nama proyek/pelaksana. Setiap hasil dapat diketuk untuk membuka detail. File: `assets/pub-bot.js|css`; hapus dua baris di `index.html` untuk menonaktifkan. Catatan: ini asisten berbasis aturan kata kunci, bukan model AI, sehingga hanya menjawab pertanyaan seputar data proyek.

## v3.13
**Publik** — **Perubahan sejak kunjungan terakhir**: saat dibuka, bila ada proyek yang progresnya berubah atau proyek baru sejak terakhir Anda berkunjung, muncul pemberitahuan kecil dengan tombol *Lihat* (daftar +/− persen, ketuk untuk membuka proyek). Pembanding disimpan di perangkat (`pantas-seen`); kunjungan pertama dan `?demo=1` tidak menampilkannya. **Tambah tenggat ke kalender**: tombol di detail proyek aktif yang punya target, mengunduh berkas `.ics` (acara sehari penuh dengan pengingat 7 hari sebelumnya) yang bisa dibuka di Google/Apple/Outlook Calendar. File: `assets/pub-extra.js|css`; hapus dua baris di `index.html` untuk menonaktifkan. Cache service worker `pantas-v3-15`.

## v3.14
**Publik** — **Kalender tenggat**: tombol di Beranda membuka kalender bulanan (minggu mulai Senin) dengan lencana jumlah proyek jatuh tempo per tanggal — merah bila sudah lewat tenggat dan belum selesai, hijau bila semuanya selesai. Ketuk tanggal untuk melihat daftar proyeknya, ketuk proyek untuk membuka detail. File: `assets/pub-cal.js|css`; hapus dua baris di `index.html` untuk menonaktifkan. Cache service worker `pantas-v3-16`.

## v3.15
**Peta** — tiga tombol baru di kolom tombol peta: **Zona risiko** (pendar merah/kuning di sekitar proyek terlambat dan perlu perhatian; makin besar bila makin tertinggal dari rencana), **Tur proyek** (terbang otomatis dari proyek paling bermasalah ke yang selesai, dengan kartu progres, jeda/lanjut, sebelumnya/berikutnya, berhenti otomatis jeda saat peta digeser; ketuk nama untuk membuka detail), dan **Ukur jarak** (ketuk peta untuk menandai titik, jarak total tampil dalam m/km, ada undo dan hapus semua). Esc mengakhiri tur/pengukur. File: `assets/pub-map.js|css`; hapus dua baris di `index.html` untuk menonaktifkan. Cache service worker `pantas-v3-17`.

## v3.16
**Peta** — **Rencana kunjungan lapangan** (tombol penunjuk jalan di kolom tombol peta): pilih cakupan (terlambat / terlambat + perlu perhatian / semua yang belum selesai) dan kecamatan, lalu aplikasi memilih maksimal 10 proyek paling tertinggal dan mengurutkannya dengan metode tetangga terdekat (opsional mulai dari lokasi pengguna). Rute digambar bernomor di peta, lengkap dengan jarak garis lurus total, daftar yang bisa diketuk, tombol **Buka di Google Maps** (titik berurutan sebagai waypoint) dan **Salin daftar** untuk dibagikan ke tim. File: `assets/pub-rute.js|css`; hapus dua baris di `index.html` untuk menonaktifkan. Cache service worker `pantas-v3-18`.

## v3.17 — Pemantauan tahapan rumah pompa & drainase
Progres satu angka sulit dipantau, jadi tiap proyek kini dapat dipecah menjadi **tahapan pekerjaan berbobot**.
- **Admin** (form Tambah/Edit Proyek): bagian *Tahapan pekerjaan* dengan **template** Rumah Pompa (persiapan, struktur bawah, struktur atas, mekanikal, elektrikal, uji coba, finishing) dan Drainase (persiapan, galian, pemasangan U-ditch/box culvert, pengecoran, penutup, finishing); nama, bobot, dan % selesai tiap tahap dapat diubah. Opsi **Hitung progres otomatis** mengisi kolom Progres dari tahapan (rata-rata tertimbang bobot). Untuk Drainase ada **panjang saluran total/terpasang (m)**.
- **Publik**: detail proyek menampilkan daftar tahapan dengan bar progres dan penanda *sedang dikerjakan*, bar panjang terpasang, dan peringatan bila progres yang dilaporkan menyimpang ≥5% dari hitungan tahapan. Beranda menampilkan **posisi tahapan** (berapa rumah pompa/drainase berada di tiap tahap).
- **Server**: `api/proyek.js` kini menyimpan field `tahap` (maks. 12 tahap) dan `vol`; perubahannya ikut tercatat di log. Data contoh diperbarui. Catatan: impor/ekspor Excel hanya membawa kolom lama; gunakan JSON untuk membawa tahapan.
File publik: `assets/pub-tahap.js|css`. Cache service worker `pantas-v3-19`.

## v3.18 — Deteksi proyek mandek
Proyek yang masih berjalan tetapi **progresnya tidak berubah** dalam waktu lama kini terdeteksi otomatis (dihitung dari tanggal terakhir progres benar-benar naik di `riwayat`, atau tanggal `upd` bila riwayat kosong).
- **Publik**: kartu *Proyek mandek* di Beranda (pilih batas ≥14 / ≥30 / ≥60 hari; ketuk proyek untuk membuka) dan peringatan di detail proyek bila progres tidak bergerak ≥14 hari. File: `assets/pub-mandek.js|css`.
- **Admin**: banner kuning di atas tabel berisi proyek mandek ≥30 hari (sesuai wilayah admin) dengan tombol **Perbarui** yang langsung membuka form edit.
Tidak ada perubahan server/data. Cache service worker `pantas-v3-20`.

## v3.19 — Laporan mingguan siap WhatsApp
Tombol **Laporan mingguan (WhatsApp)** di Beranda membuat teks laporan otomatis dari data proyek: ringkasan (jumlah, rata-rata, status), kemajuan 7 hari terakhir (dari `riwayat`), proyek terlambat, proyek mandek ≥30 hari, dan proyek jatuh tempo 14 hari ke depan. Dapat disaring per **jenis** (Rumah Pompa/Drainase) dan **kecamatan**, diedit sebelum dikirim, lalu **Salin** atau **Kirim WhatsApp** (menu bagikan di ponsel, `wa.me` di desktop). Daftar dibatasi agar muat di satu pesan. File: `assets/pub-lapor.js|css`; tanpa perubahan server. Cache service worker `pantas-v3-21`.

## v3.20 — Skor kesehatan proyek & Mode TV
- **Skor kesehatan (0–100)** tiap proyek aktif, dari: ketertinggalan terhadap rencana, lamanya progres diam, tenggat (lewat/mepet), dan kesesuaian progres dengan tahapan. Label *Sehat* (≥80), *Waspada* (60–79), *Berisiko* (40–59), *Kritis* (<40). Tampil sebagai cincin di detail proyek lengkap dengan faktor penyebabnya, dan kartu **Skor kesehatan proyek** di Beranda berisi 5 proyek paling perlu intervensi. Fungsi `window.skorProyek(p)` tersedia untuk modul lain.
- **Mode TV (layar kantor)**: tombol di Beranda atau alamat `/?tv=1` membuka dasbor layar penuh — enam angka utama dan daftar proyek paling bermasalah yang berganti tiap 9 detik, jam, dan muat ulang data otomatis tiap 5 menit. Esc/✕ untuk keluar.
File: `assets/pub-sehat.js|css`; tanpa perubahan server. Cache service worker `pantas-v3-22`.

## v3.21 — SIAGA HUJAN (kesiapan kota menghadapi hujan)
Fitur unggulan yang menyatukan **prakiraan cuaca nyata** dengan **progres proyek drainase & rumah pompa** menjadi peringatan dini yang dapat ditindaklanjuti.
- **Cara kerja**: proyek dikelompokkan per kecamatan; curah hujan puncak 3 hari tiap kecamatan diambil dari Open-Meteo (satu permintaan untuk semua kecamatan, tanpa API key). **Kesiapan** kecamatan = rata-rata efektivitas proyek (60% progres + 40% skor kesehatan; proyek selesai = 100%). **Risiko genangan (0–100)** = `100 × min(1, hujan/80) × (0,2 + 0,8 × (1 − kesiapan))`, dikelompokkan Aman (<25), Waspada (25–49), Siaga (50–74), Bahaya (≥75).
- **Peta**: lingkaran zona dan lencana skor/curah hujan per kecamatan (berdenyut bila Bahaya).
- **Simulasi "bagaimana jika"**: pilih hujan 25/50/100/150 mm/hari untuk melihat kecamatan mana yang rawan *seandainya* hujan ekstrem terjadi hari ini.
- **Keputusan**: ketuk kecamatan untuk melihat kapasitas (rumah pompa & drainase selesai), proyek paling kritis, dan rekomendasi tindakan; **Salin briefing** untuk dibagikan ke tim.
- Akses: tombol awan-petir di peta atau tombol *Siaga Hujan* di Beranda. File: `assets/pub-siaga.js|css`; tanpa perubahan server. Cache service worker `pantas-v3-23`.
Catatan model: bobot bersifat heuristik untuk prioritisasi, bukan model hidrologi; dapat dikalibrasi lewat konstanta di `pub-siaga.js`.

## v3.22 — MESIN WAKTU
Putar ulang perkembangan **seluruh proyek di peta** dari catatan pertama hingga hari ini, berdasarkan `riwayat` progres. Penanda berubah warna dari merah ke hijau (biru = selesai, abu-abu = belum tercatat); cincin emas menandai proyek yang baru bergerak pada langkah itu. Panel menampilkan tanggal, rata-rata progres kota, jumlah proyek tercatat/selesai, grafik garis dengan kursor, tombol putar/jeda, penggeser waktu, dan kecepatan 1×/2×/4×. Putar otomatis saat dibuka. Akses: tombol jam di peta atau tombol *Mesin Waktu* di Beranda. Membutuhkan riwayat progres (terbentuk otomatis tiap progres diperbarui). File: `assets/pub-waktu.js|css`; tanpa perubahan server. Cache service worker `pantas-v3-24`.

## v3.23 — SIMULASI BADAI
Pertunjukan sinematik di atas peta: **hujan turun** (partikel kanvas), langit menggelap, **petir & guntur** pada skenario Ekstrem, dan **genangan naik** di kecamatan yang drainasenya belum siap — lengkap riak air saat melewati ambang. Rumah pompa selesai tampil sebagai cincin hijau berputar (*pompa aktif*), yang belum selesai sebagai cincin abu-abu bersilang (berkedip merah saat wilayahnya tergenang). Pilih intensitas **Ringan 20 / Lebat 50 / Ekstrem 100 mm/jam**; simulasi 3 jam dipadatkan menjadi 30 detik dengan jam, grafik batang tinggi air per kecamatan, dan **ringkasan hasil** (jumlah kecamatan tergenang, yang terparah, proyek yang harus diprioritaskan) yang bisa disalin.
- **Model (heuristik)**: kapasitas buang tiap kecamatan = `15 + 60 × kesiapan + 12 × jumlah rumah pompa selesai` (mm/jam); tinggi air bertambah sebesar `hujan − kapasitas`; tergenang bila ≥ 60 mm. Hujan naik-turun dalam 70% waktu pertama lalu reda. Tidak membutuhkan jaringan.
- Suara hujan/guntur dibuat WebAudio (tombol 🔊/🔇); `prefers-reduced-motion` dihormati (tanpa partikel/petir, waktu dipercepat).
- Akses: tombol awan-hujan di peta atau tombol *Simulasi Badai* di Beranda. File: `assets/pub-badai.js|css`; tanpa perubahan server. Cache service worker `pantas-v3-25`.

## v3.24 — MODE DEMO JURI
Presentasi otomatis berpemandu (±2 menit, 9 langkah) yang menjalankan fitur-fitur unggulan langsung di aplikasi sambil menampilkan **teks penjelas** dan **narasi suara bahasa Indonesia** (Web Speech API): zona risiko → skor kesehatan & tahapan proyek terburuk → Tanya Pantas (mengetik sendiri) → rencana kunjungan lapangan → Siaga Hujan (simulasi 100 mm) → Mesin Waktu → Simulasi Badai ekstrem → penutup. Kontrol: jeda/lanjut, sebelumnya/berikutnya, bisukan suara, keluar; pintasan Esc, ←, →. Langkah yang fiturnya tidak terpasang dilewati otomatis.
- Mulai dari tombol kuning **Demo untuk Juri** di Beranda, atau buka `/?juri=1` agar langsung berjalan.
- Suara membutuhkan satu interaksi pengguna (tombol mulai); bila suara tidak tersedia, demo tetap berjalan dengan teks. Durasi tiap langkah menyesuaikan panjang narasi.
File: `assets/pub-demo.js|css`; tanpa perubahan server. Cache service worker `pantas-v3-26`.

## v3.25 — ASISTEN SUARA
Tombol mikrofon 🎙️ di samping *Tanya Pantas*: **bicara ke aplikasi** (pengenalan suara `id-ID`, teks muncul langsung saat berbicara) dan **jawaban dibacakan** (sintesis suara). Mode **∞ suara** di kepala jendela obrolan membuat mikrofon menyala kembali setelah tiap jawaban (percakapan tanpa sentuhan).
- **Perintah ucap/ketik** (juga berlaku bila diketik di Tanya Pantas): "jalankan simulasi badai ekstrem", "siaga hujan 100 mm", "mesin waktu", "rute kunjungan", "tur proyek", "zona risiko", "ukur jarak", "mode TV", "laporan mingguan", "kalender", "demo juri".
- **Pertanyaan baru**: "proyek paling kritis" (skor kesehatan + alasan), "proyek mandek", "tahapan"/"tahap mekanikal" (posisi tahapan rumah pompa & drainase). Awalan "Pantas, …" diabaikan.
- Pengenalan suara membutuhkan Chrome/Edge/Safari terbaru, HTTPS, izin mikrofon, dan koneksi internet (diproses penyedia peramban). Tanpa itu, perintah tetap berfungsi bila diketik. File: `assets/pub-suara.js|css`; tanpa perubahan server. Cache service worker `pantas-v3-27`.

## v3.26 — Laporan Excel lengkap (admin)
Tombol hijau **Laporan Excel** di toolbar admin mengunduh `laporan-proyek-TANGGAL.xlsx` (sesuai wilayah admin) berisi empat lembar: **Ringkasan** (rata-rata & tertimbang nilai, hitungan status, mandek, rata-rata skor), **Proyek** (deviasi, status, **skor kesehatan & label**, **tahap saat ini**, progres dari tahapan, panjang terpasang, sisa hari, **hari tanpa kemajuan**), **Tahapan** (satu baris per tahap tiap proyek), dan **Per Kecamatan** (diurutkan dari progres terendah). Siap dilampirkan ke laporan dinas. Ekspor XLSX biasa kini menulis `tahap`/`vol` sebagai teks JSON (sebelumnya terbaca `[object Object]`). Tanpa perubahan server; cache service worker `pantas-v3-28`.

## v3.27 — MODE AR LAPANGAN
Realitas tertambah di peramban HP: **kamera belakang** menjadi latar, lalu proyek di sekitar muncul sebagai kartu melayang sesuai **arah kompas** dan **jarak GPS** (nama, jarak, progres, status berwarna; makin jauh makin kecil & pudar, kartu bertumpuk disusun otomatis). Dilengkapi **radar mini** berputar, pilihan radius (500 m–5 km), dan kartu detail saat kartu diketuk (progres, tahap saat ini, skor kesehatan, tombol **Rute** ke Google Maps dan **Detail**).
- **Tanpa sensor/kamera** (laptop, izin ditolak, sensor arah tidak ada): otomatis **mode simulasi** — latar gradien, lokasi di pusat sebaran proyek, geser layar / tombol ← → untuk memutar arah. Tombol ⟲ mengalihkan manual. Cocok untuk demo di laptop juri.
- Butuh HTTPS dan izin kamera, lokasi, dan sensor gerak (iOS meminta izin sensor saat tombol diketuk). Gunakan HP dalam posisi tegak (potret). Akurasi bergantung GPS dan kompas perangkat; tidak ada data yang dikirim ke server.
- Akses: tombol teal *Mode AR Lapangan* di Beranda. File: `assets/pub-ar.js|css`; tanpa perubahan server. Cache service worker `pantas-v3-29`.

## v3.28 — Perbaikan tampilan mobile & Kecamatan Saya
**Perbaikan (mobile)**
- **Halaman melebar sehingga header/hero tampak lebih sempit dari konten** — akar masalah: `@media(max-width:760px){.pgrid{grid-template-columns:1fr}}` memakai `1fr` (minimum `auto`), sehingga kolom melebar mengikuti nama proyek panjang pada kartu *Tenggat Terdekat*/*Pantauan Saya* (halaman jadi ±587 px pada layar 412 px). Diganti `minmax(0,1fr)` pada `.plus`, `.pgrid`, dan `.pw` (`assets/pub-plus.css`).
- **Teks "Foto tidak dapat dimuat" di banner merah** — bentrok nama kelas: `.insight.bad` ikut terkena aturan penanda foto gagal `.bad`. Aturan di `assets/pub.css` kini hanya berlaku untuk `.bad:not(.insight)`.
- `assets/mobile-fix.css` (dimuat terakhir): `overflow-x:clip` pelindung, kartu *progres tertimbang* disusun vertikal di layar sempit, tombol aksi Beranda rata tengah, tombol melayang *Tanya Pantas* & mikrofon dibuat ringkas (ikon bulat 48 px) dengan ruang tambahan di bawah halaman agar tidak menutupi konten, panel obrolan dibatasi tinggi layar.
- Diverifikasi dengan peramban tanpa kepala pada lebar 360/412/1280 px: lebar dokumen = lebar layar, tanpa galat JavaScript.

**Fitur baru — Kecamatan Saya**: kartu personal di Beranda; pilih kecamatan atau **deteksi lokasi** (kecamatan proyek terdekat), lalu lihat jumlah proyek, rata-rata progres (cincin), hitungan status, proyek yang paling perlu perhatian (skor kesehatan), tenggat terdekat, tombol **Lihat di peta** dan **Bagikan** (WhatsApp/menu bagikan). Pilihan tersimpan di perangkat (`pantas-kec`). File: `assets/pub-kec.js|css`. Cache service worker `pantas-v3-30`.

## v3.29 — Satu pintu "Demo untuk Juri" & Peringatan Dini Hujan
**Penyederhanaan demo**: "Coba mode demo" dan "Demo untuk Juri" digabung menjadi satu — **Demo untuk Juri**. Tombolnya ada di Beranda dan di Panduan (?) (menggantikan "Coba mode demo"; tur lama diberi nama *Tur panduan singkat*). Bila sudah ada data proyek, presentasi berpemandu langsung berjalan pada data tersebut; bila belum ada data, aplikasi otomatis memuat data contoh lalu memulai presentasi (`/?demo=1&juri=1`). Teks petunjuk, banner ("Demo — data contoh, bukan data resmi"), dan judul tombol bantuan diseragamkan. Parameter lama `?demo=1` tetap berfungsi untuk tautan yang sudah dibagikan.

**Peringatan Dini Hujan**: banner otomatis di puncak Beranda — prakiraan hujan 3 hari (Open-Meteo, satu permintaan untuk semua kecamatan, di-cache 10 menit) digabung dengan kesiapan proyek tiap kecamatan memakai model Siaga Hujan. Tingkat: *Aman* (hijau), *Waspada*, *Siaga*, *Bahaya*; menyebut hujan puncak, hari, dan kecamatan berisiko tinggi, serta baris khusus untuk **Kecamatan Saya**. Tombol *Lihat di peta* membuka Siaga Hujan; ✕ menyembunyikan selama 6 jam. File: `assets/pub-dini.js|css`; tanpa perubahan server. Cache service worker `pantas-v3-31`.

## v3.30 — PINDAI PROGRES (cek progres fisik dengan kamera)
Kamera HP dipakai sebagai **alat ukur lapangan** untuk memeriksa apakah progres yang dilaporkan masuk akal. Semua berjalan di peramban (tanpa AI cloud, tanpa server, tanpa API key). Buka dari tombol ungu **Pindai Progres** di Beranda, `/?pindai=1`, atau ucapkan/ketik "pindai progres" di Tanya Pantas.
- **📏 Tinggi** (rumah pompa) — klinometer: bidik *dasar* lalu *puncak* bangunan; jarak dihitung otomatis dari tinggi HP (`d = tinggi mata ÷ tan(sudut ke bawah)`), tinggi = `d × (tan puncak − tan dasar)`. Bisa juga mengisi jarak manual. Hasil dibandingkan dengan tinggi rencana (isi sekali dari gambar kerja, tersimpan di perangkat) → persen terbangun.
- **🚶 Susur GPS** (drainase) — berjalan menyusuri saluran terpasang; jarak dijumlah dari GPS (titik akurasi buruk dan lonjakan dibuang) dengan jejak digambar langsung. Dibandingkan dengan panjang rencana (`vol.t` bila ada).
- **🎯 Segmen** — bidik titik-titik di tanah (≤ 40 m) untuk mengukur satu potongan saluran. Sengaja **tanpa persentase** karena sampel pendek tidak mewakili total.
- **Vonis jujur** — selisih ≤ 10 poin: *Sesuai*; lebih rendah: *perlu ditinjau*; lebih tinggi: *progres mungkin belum diperbarui*. Pembanding progres rumah pompa memakai tahap "struktur atas/bangunan" bila ada (tinggi hanya satu indikator; mekanikal/elektrikal tidak terlihat dari tinggi). Setiap hasil menampilkan rentang galat (±, dari simulasi galat sensor 1°).
- **Foto bukti bercap** — PNG dengan nama proyek, koordinat GPS, **jarak ke titik proyek (✔ di lokasi / ✖ di luar)**, arah kompas, waktu WIB, hasil ukur, dan pengukur progres; bisa dibagikan (menu bagikan HP) atau diunduh.
- **Pembanding foto** — foto terakhir (milik Anda di perangkat, atau foto admin) bisa ditampilkan transparan di kamera (👻) agar sudut bidik sama, lalu **geser sebelum/sesudah** dan **peta panas perubahan** (indikatif, dari selisih kecerahan; peka cahaya dan sudut).
- **Pindai QR** — tombol ▦ membaca QR papan proyek (v3.11) dan langsung memilih proyek (BarcodeDetector; cadangan jsQR dari CDN). Proyek juga dipilih otomatis bila GPS ≤ 300 m dari titik proyek.
- **Tanpa sensor** (laptop): mode simulasi — geser layar / tombol panah untuk memutar & miring, Enter mengunci titik.
- Catatan akurasi: sensor kemiringan HP ±1° (jarak ukur ideal 5–30 m); GPS ±5–10 m. Ini alat **pemeriksa awal**, bukan pengganti opname/volume resmi.
- File: `assets/pub-pindai.js|css`; tanpa perubahan server/data. Foto mentah pembanding disimpan di IndexedDB perangkat. Cache service worker `pantas-v3-32`.

## v3.37 — LAPORAN WARGA
Warga kini bisa **melapor langsung** genangan/banjir, saluran tersumbat, atau kerusakan saluran/rumah pompa — lengkap lokasi dan foto — dan petugas menanggapinya dari panel admin. Ini fitur pertama yang menerima masukan dari publik.
- **Publik** (tombol merah *Lapor Warga* di Beranda, atau `/?lapor=1`): pilih jenis, tulis uraian, tentukan lokasi (ketuk peta mini, geser penanda, atau *Lokasi saya*), foto opsional (dikompres di peramban, maks. ±800 KB), kontak opsional. Setelah terkirim warga mendapat **kode `LP-XXXXXX`** untuk memantau status. Tab **Laporan saya** (tersimpan di perangkat) menampilkan status + tanggapan petugas dan memberi tahu bila status berubah. Tombol megafon di peta menampilkan **laporan yang sudah terverifikasi** sebagai penanda berwarna (selesai dipudarkan).
- **Admin** (menu *Laporan Warga*, lencana jumlah laporan baru): filter status/jenis/pencarian, foto, tautan Google Maps, **proyek terdekat** (≤3 km) dari lokasi laporan, ubah status (Baru → Terverifikasi → Diproses → Selesai / Ditolak), tulis tanggapan, hapus. Admin berwilayah hanya melihat laporan di kecamatannya; semua perubahan tercatat di Log Aktivitas.
- **Server** (`api/laporan.js`, data `laporan.json` + foto `lapor/<id>` di Blob privat): validasi jenis/uraian/lokasi (harus di sekitar Surabaya), cek isi file foto (bukan SVG/HTML), **batas 3 laporan/jam dan 8/hari per perangkat** (IP di-hash), penolakan laporan ganda, kolom jebakan anti-bot, dan maksimal 1.500 laporan tersimpan. Laporan **baru** tidak pernah tampil publik; foto, uraian, dan tanggapan baru tampil setelah diverifikasi. Kontak hanya terlihat admin.
- Tidak ada Environment Variable baru. Muat ulang situs dua kali agar service worker `pantas-v3-37` aktif. File: `api/laporan.js`, `assets/pub-warga.js|css`, `assets/admin-warga.js|css`; hapus baris `<link>`/`<script>` terkait untuk menonaktifkan.
- Catatan: pada trafik besar, pertimbangkan database sungguhan (Redis/KV/Postgres) dan CAPTCHA; penyimpanan berbasis satu berkas JSON cocok untuk skala puluhan laporan per hari.

## v3.38 — STATUS OPERASIONAL RUMAH POMPA
Rumah pompa yang sudah selesai dibangun belum tentu berfungsi. Fitur ini memantau **apakah pompa benar-benar siap beroperasi**.
- **Admin** (menu *Status Pompa*): untuk tiap rumah pompa berprogres 100% pilih status **Beroperasi / Siaga / Gangguan / Mati** plus keterangan singkat; langsung tersimpan. Admin berwilayah hanya mengubah pompa di kecamatannya (dicek di server); tiap perubahan masuk Log Aktivitas.
- **Publik**: kartu *Status Rumah Pompa* di Beranda (hitungan per status, daftar pompa bergangguan/mati diurutkan dari yang terlama, ketuk untuk membuka detail) dan panel *Status operasional* di detail rumah pompa dengan keterangan, waktu pembaruan, dan **riwayat 10 perubahan terakhir**.
- **Server**: `api/pompa.js` (GET publik, PUT admin), data `pompa.json` di Blob privat. Tidak ada Environment Variable baru. File: `assets/pub-pompa.js|css`, `assets/admin-pompa.js`. Cache service worker `pantas-v3-38`.

## v3.39 — JADWAL PEMELIHARAAN SALURAN & POMPA
Warga dan petugas bisa melihat **kapan dan di mana** pengerukan saluran, perbaikan, atau uji coba pompa dilakukan.
- **Admin** (menu *Jadwal Pemeliharaan*): tambah/ubah/hapus jadwal — judul, jenis (pengerukan, perbaikan, uji coba pompa, lainnya), status (terjadwal, berlangsung, selesai, dibatalkan), kecamatan, lokasi, tanggal mulai–selesai, catatan untuk warga. Admin berwilayah hanya mengelola kecamatannya (dicek di server); semua perubahan masuk Log Aktivitas.
- **Publik**: kartu *Jadwal Pemeliharaan* di Beranda (jumlah berlangsung / 7 hari ke depan, 3 jadwal teratas; **Kecamatan Saya** diutamakan), dialog daftar lengkap dengan filter kecamatan, dan tombol **tambah ke kalender** (.ics) per jadwal. Jadwal selesai/dibatalkan/lewat otomatis disembunyikan.
- **Server**: `api/jadwal.js` (GET publik; POST/PUT/DELETE admin; validasi tanggal, maks. 600 jadwal), data `jadwal.json` di Blob privat. Tanpa Environment Variable baru. File: `assets/pub-jadwal.js|css`, `assets/admin-jadwal.js`. Cache service worker `pantas-v3-39`.

## v3.40 — PENGUMUMAN RESMI
Spanduk di puncak situs publik untuk **info darurat, imbauan, atau pemberitahuan** dari pemerintah kota/petugas (mis. "Hujan lebat — hindari underpass", "Pompa X sedang diperbaiki").
- **Admin** (menu *Pengumuman*): judul, isi, tingkat (**Info** biru / **Waspada** oranye / **Darurat** merah berdenyut), untuk seluruh kota atau satu kecamatan, dan batas waktu tayang (maks. 90 hari; otomatis hilang setelahnya). Pengumuman seluruh kota hanya untuk superuser/admin tanpa batas wilayah; admin berwilayah hanya untuk kecamatannya (dicek di server). Tercatat di Log Aktivitas.
- **Publik**: maksimal 3 spanduk, diurutkan dari tingkat tertinggi lalu **Kecamatan Saya**; bisa ditutup per pengumuman (diingat di perangkat), muncul kembali bila ada yang baru. Segar tiap 5 menit.
- **Server**: `api/info.js`, data `info.json` di Blob privat. Tanpa Environment Variable baru. File: `assets/pub-info.js|css`, `assets/admin-info.js`. Cache service worker `pantas-v3-40`.

## v3.41 — PANTAS STORY + tampilan baru (publik, admin, superuser)
**Fitur baru — Pantas Story** (`assets/pub-story.js|css`): rangkuman kota ala *story* layar penuh (7–8 slide: progres rata-rata, status proyek, rumah pompa & status operasional, proyek paling perlu dikejar, kecamatan terdepan, jadwal & laporan warga, ajakan melapor). Ketuk kanan/kiri, **tahan untuk jeda**, geser ke bawah/Esc untuk keluar, angka berhitung naik, bisa **dibagikan**. Buka dari tombol di hero, tile *Story Kota*, atau `/?story=1`. Memakai data yang sudah ada (tanpa server baru).

**Publik** (`assets/pub-ui.js|css`): Beranda yang tadinya satu halaman ±7.700 px berisi puluhan kartu bertumpuk kini dikelompokkan menjadi **Pusat Fitur** (tile berikon: Story, Lapor Warga, Kalender, AR, Pindai, dll.) dan **bagian lipat** — *Sorotan hari ini* (terbuka), *Peringatan & operasional*, *Analisis & peringkat*, *Untuk warga* (keadaan buka/tutup diingat). Tinggi Beranda ponsel turun ±60%. Ditambah header kaca, hero bertekstur, kartu statistik yang terangkat saat disentuh, navigasi bawah dengan penanda aktif, dan fokus keyboard yang jelas. Modul lama tidak diubah — kartu hanya dipindahkan (hapus dua baris `<link>/<script>` `pub-ui` untuk kembali ke tata letak lama).

**Admin & Superuser** (`assets/admin-ui.js|css`): layar login baru (logo, kaca, latar bergerak); sidebar dengan label grup (Utama · Operasional & warga · Superuser · Akun) dan penanda aktif bergradasi; **dashboard baru** dengan sapaan sesuai jam (WIB), nama, dan peran.
- **Superuser**: tema indigo + lencana permata, **Pusat Komando** — admin aktif, laporan baru, pengumuman tayang, jadwal 7 hari, *Perlu dikerjakan*, dan **Aktivitas terbaru** (6 entri log).
- **Admin**: lencana wilayah kerja, ringkasan proyek di wilayahnya (jumlah, rata-rata progres, laporan, jadwal), *Perlu dikerjakan* dan tips cepat.
- Daftar tugas dihitung otomatis: laporan warga belum diverifikasi, proyek terlambat tanpa catatan, proyek mandek ≥30 hari, proyek lewat target, rumah pompa selesai yang belum dilaporkan statusnya — tiap baris langsung membuka halaman terkait.
Cache service worker `pantas-v3-41`.

## v3.42 — "Saya juga terdampak" + Lencana Warga Peduli
- **Konfirmasi warga**: di popup laporan terverifikasi pada peta, tombol **Saya juga terdampak** (satu suara per perangkat per laporan, ditegakkan di server lewat hash IP; hanya laporan terverifikasi/diproses). Jumlahnya tampil di popup; laporan selesai menutup suara.
- **Admin → Laporan Warga**: lencana *👥 N terdampak* dan urutan baru **Prioritas tertinggi** (skor = (1 + terdampak) × bobot jenis + umur laporan; laporan selesai/ditolak diturunkan) sehingga petugas menangani titik yang paling banyak dirasakan dulu.
- **Lencana Warga Peduli** (tab *Laporan saya*): poin = 3 per laporan terkirim + 1 per dukungan → Warga Pemula, Pengamat Saluran (3), Penjaga Kota (9), Pahlawan Banjir (20), dengan bar kemajuan. Disimpan di perangkat.
- Server: `api/laporan.js` (`POST ?konfirmasi=<id>`), data tetap di `laporan.json`. Tanpa Environment Variable baru.

## v3.43 — TEMA WARNA + KONTAK LAYANAN
**Tema warna (publik, admin, superuser)** — `assets/tema.js|css`. Tombol palet 🎨 di header publik, di bilah atas admin/superuser, dan di layar login. Pilih **6 warna** — Laut (biru), Zamrud (hijau), Anggrek (ungu), Samudra (teal), Senja (jingga), Mawar (magenta) — dan **mode** Terang / Gelap / Otomatis. Pilihan disimpan di perangkat dan dipakai bersama oleh situs publik dan admin.
- Seluruh gradasi utama (header, hero, sidebar admin, login, dashboard, tile, tombol, bar progres, tombol Bootstrap) mengikuti warna tema; warna status (hijau/kuning/merah/biru) tetap semantik agar tidak membingungkan.
- **Mode gelap berwarna, bukan hitam**: latar, kartu, garis, dan teks diberi rona sesuai tema (mis. Zamrud = hijau tua kehutanan, Anggrek = ungu tua), kartu lebih terang dari latar dengan kilau halus. Mode terang: latar halaman ber-rona lembut, bukan putih polos. Warna isian tombol dipilih gelap cukup agar teks putih tetap terbaca (≥4,5:1 pada tombol utama).
- Superuser tidak lagi punya palet sendiri; identitasnya ditandai lencana permata emas + sapaan "akses penuh".
**Kontak Layanan** — direktori nomor penting dengan tombol **telepon** dan **WhatsApp**. Admin (menu *Kontak Layanan*): nama, jenis (darurat, UPT/dinas, pos pompa, kecamatan, lainnya), kecamatan atau seluruh kota, telepon, WhatsApp, jam layanan, catatan; admin berwilayah hanya untuk kecamatannya; nomor divalidasi di server. Publik: tile *Kontak Layanan* dengan filter jenis dan kecamatan (Kecamatan Saya otomatis), **112** selalu tersedia, kontak darurat diurutkan pertama. File: `api/kontak.js` (data `kontak.json`), `assets/pub-kontak.js|css`, `assets/admin-kontak.js`. Cache service worker `pantas-v3-43`.

## v3.44 — CEK RISIKO GENANGAN DI LOKASI SAYA
Warga memeriksa **seberapa rawan genangan di tempatnya** — tile *Cek Risiko Lokasi* di Beranda atau `/?risiko=1`. Pilih **Gunakan lokasi saya** (GPS) atau pilih kecamatan; hasilnya skor **0–100** (Rendah <30, Sedang <55, Tinggi <75, Sangat tinggi) dengan gauge animasi, daftar **alasan**, **saran tindakan**, 3 proyek terdekat (ketuk untuk membuka), tombol **Bagikan hasil** (WhatsApp) dan **Lapor genangan**.
- **Faktor**: kesiapan rumah pompa ≤3 km (progres × jarak; pompa berstatus gangguan/mati tidak dihitung — memakai *Status Rumah Pompa*), progres proyek drainase ≤2 km, laporan warga terbuka ≤1 km (+ jumlah "terdampak"), dan puncak **prakiraan hujan 3 hari** dari Open-Meteo (tanpa API key). Bila cuaca tak termuat, skor diperkecil dan pengguna diberi tahu.
- **Privasi**: seluruh hitungan di peramban; koordinat hanya dikirim ke Open-Meteo (pembulatan 3 desimal) untuk prakiraan, tidak ke server kami. Tanpa perubahan server. File: `assets/pub-risiko.js|css`. Cache service worker `pantas-v3-44`.
- Catatan: model heuristik untuk kewaspadaan warga, **bukan** peta banjir resmi; kalibrasi bobot di `hitung()` bila ada data hidrologi.

## v3.45 — SUARA WARGA (penilaian & ulasan proyek)
Warga menilai proyek (★1–5 + komentar) dan petugas memoderasi sebelum tampil.
- **Publik**: panel *Penilaian warga* di detail proyek (rata-rata, 3 ulasan terbaru, formulir bintang + komentar + nama panggilan opsional) dan kartu **Suara Warga** di Beranda (*Paling diapresiasi* dan *Perlu perhatian* bagi proyek bernilai <3). Nilai 1–2 wajib beralasan (≥10 karakter) agar bisa ditindaklanjuti.
- **Admin** (menu *Ulasan Warga*, lencana jumlah yang menunggu): Setujui / Tolak / Hapus. **Hanya ulasan yang disetujui yang tampil dan dihitung** sehingga tidak bisa dipakai menggiring nilai. Admin berwilayah hanya melihat ulasan proyek di kecamatannya; semua moderasi masuk Log Aktivitas.
- **Server** (`api/ulasan.js`, data `ulasan.json`): 1 ulasan per proyek per perangkat (hash IP), maks. 8 per hari, kolom jebakan anti-bot, teks dibersihkan dan selalu ditampilkan sebagai teks (bukan HTML). Tanpa Environment Variable baru. File: `assets/pub-ulasan.js|css`, `assets/admin-ulasan.js`. Cache service worker `pantas-v3-45`.

## v3.46 — LINIMASA PROYEK
Tombol **Linimasa proyek** di detail tiap proyek membuka garis waktu vertikal yang menyatukan semua yang pernah terjadi pada proyek itu: pencatatan awal dan tiap perubahan progres (naik/diam/dikoreksi), **foto lokasi** (dengan thumbnail), **perubahan status operasional pompa** (rumah pompa), **laporan warga** dalam radius 300 m, status *selesai*, serta penanda **target** (garis putus-putus bila di masa depan, merah bila terlewati) dengan **perkiraan selesai** dari laju progres. Ringkasan di atas: progres, hari tercatat, laju % per minggu; penanda "Hari ini" berdenyut. Dibangun dari data yang sudah ada (riwayat, galeri, `/api/pompa`, `/api/laporan?publik=1`) — tanpa server baru. File: `assets/pub-linimasa.js|css`. Cache service worker `pantas-v3-46`.

## v3.47 — Laporan Bulanan Cetak (admin)
Menu **Laporan Bulanan** menyusun dokumen A4 otomatis untuk bulan terpilih: ringkasan (total proyek, rata-rata progres vs rencana, nilai kontrak, selesai bulan ini, bar status), kemajuan bulanan dari `riwayat`, rekap per kecamatan, daftar proyek terlambat/perlu perhatian, status pompa, laporan warga & jadwal pemeliharaan, serta blok tanda tangan. Data otomatis dibatasi wilayah admin. Tombol **Cetak / Simpan PDF** memakai `window.print()` dengan CSS `@media print` (hanya dokumen yang tercetak). File: `assets/admin-laporan.js/css`.

## v3.48 — PROYEK PANTAUAN + perbaikan header mobile
Warga dapat menandai proyek dengan bintang di detail proyek. Kartu **Proyek Pantauan** di Beranda (grup "Sorotan hari ini") menunjukkan perubahan progres, status, dan catatan sejak terakhir dilihat, dengan tombol "Tandai sudah dilihat". Tersimpan di perangkat (localStorage `pantas-pantau`, maks 30), tanpa akun/server. File: `assets/pub-pantau.js/css`.
Perbaikan: pada layar ≤620 px tombol header mengecil dan teks judul disembunyikan agar tidak saling menimpa (`tema.css`).

## v3.49 — BANDINGKAN PROYEK
Dialog untuk membandingkan dua proyek berdampingan (progres vs rencana, deviasi, laju %/minggu dari riwayat, sisa waktu ke target, nilai, pelaksana) dengan penanda indikator yang unggul dan ringkasan. Dibuka dari tombol di Beranda atau dari detail proyek (proyek A terisi otomatis). File: `assets/pub-banding.js/css` (prefiks kelas `cp-`/`cmpbtn` agar tidak bentrok dengan modul Badai).

## v3.50 — RAPOR PELAKSANA
Peringkat pelaksana/kontraktor dari data proyek: jumlah proyek, selesai, terlambat, total nilai, rata-rata deviasi dari rencana, dan nilai A–D (skor = 80 + 2×deviasi − penalti proporsi terlambat). Dapat diurutkan (ketepatan/nilai/jumlah), diperluas untuk melihat proyeknya, dan tiap proyek dapat dibuka. Tombol di Beranda. File: `assets/pub-rapor.js/css`. Penilaian otomatis, bukan penilaian resmi.

## v3.51 — KUIS PANTAS
Kuis 6 soal pilihan ganda: sampai 4 soal dibuat dari data proyek terkini (kecamatan terbanyak, progres tertinggi, jumlah terlambat, rata-rata progres) dan sisanya pengetahuan keselamatan banjir/drainase. Opsi diacak, tiap jawaban disertai penjelasan, hasil berupa gelar, skor terbaik, jumlah main, dan hari beruntun (localStorage `pantas-kuis`). File: `assets/pub-kuis.js/css`.

## v3.52 — MENU SAMPING MOBILE
Pada layar ≤700 px tombol header (warna, istilah, ukuran teks, panduan, mode terang/gelap, Login Admin) dipindah ke panel samping yang dibuka tombol ☰, sehingga judul "Pemerintah Kota Surabaya · Monitoring Proyek" selalu terlihat. Tombol asli dipakai ulang (tanpa duplikasi), pemilih warna tampil di dalam panel; tutup lewat ✕, area gelap, atau Esc. Desktop tidak berubah. File: `assets/pub-menu.js/css` (aturan header mobile lama di `tema.css` dihapus).

## v3.53 — AGENDA KUNJUNGAN LAPANGAN (admin)
Menu **Kunjungan Lapangan**: rencanakan kunjungan ke proyek (tanggal + tujuan), tandai selesai dengan kondisi (Baik / Perlu perhatian / Bermasalah) dan hasil, batalkan atau hapus. Penanda "Hari ini" dan "Terlewat"; panel **Disarankan dikunjungi** menampilkan proyek terlambat/perlu perhatian yang belum dijadwalkan dan belum dikunjungi ≥14 hari (tombol Jadwalkan). API `api/kunjungan.js` khusus admin (401 tanpa login), dibatasi wilayah, tercatat di log aktivitas; data `kunjungan.json` (maks 1000). File: `assets/admin-kunjungan.js`.

## v3.54 — Perapihan menu mobile
Panel menu samping kini terbuka tepat di bawah header (label "Menu" dihapus), sehingga judul aplikasi dan tombol ☰/✕ tetap terlihat. Baris menu diberi kartu bergaya dengan ikon berlatar warna tema, dan panel diberi sudut membulat serta nuansa warna tema. Tinggi header dihitung otomatis (`--mn-h`).

## v4.0 — ROMBAK TAMPILAN + CATATAN SAYA
**Rombak tampilan situs publik** (`assets/pub-v4.css`, dimuat terakhir; mengikuti palet warna & mode gelap): header kaca terang, hero berupa kartu membulat dengan gradien dari warna tema, kartu statistik beraksen, panel/peta/kartu lebih lembut dengan bayangan berlapis, chip aktif berwarna tema, nav bawah mobile mengambang berbentuk pil dengan penanda aktif, serta hero/tata letak desktop yang dipusatkan (maks 1240 px). Cache service worker `pantas-v4-00`.
**Catatan Saya** (`assets/pub-catatan.js/css`): kotak catatan pribadi per proyek di detail proyek (simpan otomatis, maks 500 karakter, hanya di perangkat) + tombol di Beranda untuk mencari, membuka, menyalin, dan menghapus semua catatan.

## v4.1 — PELUNCUR LAYANAN (Beranda ala super-app)
Tumpukan ±14 tombol fitur di Beranda diganti peluncur: dua kartu aksi utama (Lapor Warga, Cek Risiko), grid ikon layanan cepat berwarna (Kontak, Story Kota, Kuis, Kalender, Bandingkan, Rapor), dan tombol **Semua** / **Lainnya** yang membuka lembar bawah dengan pencarian dan pengelompokan (Warga, Analisis, Lapangan, Bagikan). Tombol asli tetap dipakai sebagai pemicu, jadi modul fitur lain tidak berubah; tombol baru dari modul masa depan otomatis masuk grup "Lainnya". File: `assets/pub-v5.js/css`; `pub-ui.js` dikecualikan dari penyapuan kartu untuk `.v5`. Cache `pantas-v4-01`.

## v4.2 — MISI WARGA (gamifikasi)
Level & XP dari aktivitas nyata di perangkat: membuka proyek, memantau, mencatat, main kuis, melihat kecamatan berbeda, hari aktif & beruntun, memilih warna. 10 misi bertahap (+20–80 XP), 6 level (Warga Baru → Pahlawan Banjir), cincin XP, lencana, dan toast saat misi selesai. Tersimpan di localStorage `pantas-misi` (menyatukan data `pantas-kuis`, `pantas-catatan`, `pantas-pantau`). Masuk peluncur layanan sebagai "Misi". File: `assets/pub-misi.js/css`. Cache `pantas-v4-02`.

## v4.3 — SEGERA SELESAI
Karusel (geser, snap) proyek berprogres 60–99% di grup "Sorotan hari ini": cincin progres, sisa pekerjaan, estimasi tanggal selesai dari laju riwayat terakhir, dan penanda **Tepat waktu / Berisiko / Terlambat** dibanding target kontrak. Ketuk kartu untuk membuka proyek. File: `assets/pub-segera.js/css`. Cache `pantas-v4-03`.

## v4.4 — SIDEBAR ADMIN MOBILE BISA DI-SCROLL + PAPAN STATUS
**Perbaikan:** sidebar admin pada layar ≤991 px kini setinggi layar (`100dvh`) dan dapat di-scroll (menu bawah seperti Log Aktivitas/Akun Saya terjangkau), dengan area gelap di belakang; mengetuk di luar sidebar menutupnya (`admin-ui.css`, `admin.html`).
**Papan Status** (`assets/admin-papan.js/css`): tampilan kanban proyek per status (Terlambat · Perlu perhatian · Berjalan · Selesai), diurutkan dari yang paling tertinggal, dengan bar progres + penanda rencana, pencarian & filter jenis. Ketuk kartu untuk membuka form edit. Mengikuti wilayah admin. Cache `pantas-v4-04`.

## v4.5 — INFOGRAFIS KOTA
Poster PNG 1080×1350 (siap WhatsApp/Instagram) dibuat di perangkat dengan canvas dari data terkini: cincin progres rata-rata vs rencana, selisih, jumlah proyek & nilai kontrak, empat kotak status, dan 5 kecamatan dengan progres tertinggi; warna mengikuti palet tema. Tombol **Bagikan** (menu bagikan perangkat) atau **Unduh PNG**. Masuk peluncur layanan (grup Bagikan). File: `assets/pub-infografis.js/css`. Cache `pantas-v4-05`.

## v4.5.1 — Perbaikan konsol
- **Service worker:** permintaan non-http(s) (mis. `chrome-extension:` dari ekstensi browser) kini diabaikan, dan kegagalan `cache.put` ditangkap, sehingga error "Request scheme 'chrome-extension' is unsupported" hilang. Cache `pantas-v4-06`.
- **Peta:** `L.map` kini diberi `maxZoom:19` sehingga peringatan "cluster Map has no maxZoom specified" dari Leaflet.markercluster hilang.

## v4.5.2 — Pembaruan tidak tertinggal di versi lama
- Pendaftaran service worker memakai `updateViaCache:'none'` + `update()`, dan halaman dimuat ulang otomatis sekali saat service worker baru mengambil alih (`controllerchange`).
- Panel menu mobile menampilkan nomor versi di bawah ("Pantas Suroboyo v4.5.2") untuk memastikan versi yang aktif. Cache `pantas-v4-07`.

## v4.5.3 — PERBAIKAN DEPLOY VERCEL (batas 12 fungsi paket Hobby)
Deploy gagal dengan pesan "No more than 12 Serverless Functions can be added to a Deployment on the Hobby plan" karena folder `api/` sudah berisi 14 file. Enam handler kecil (`pompa`, `jadwal`, `info`, `kontak`, `ulasan`, `kunjungan`) dipindah ke folder `handlers/` dan dilayani oleh satu fungsi `api/s.js`; `vercel.json` me-rewrite `/api/<nama>` → `/api/s?r=<nama>` sehingga **URL API tidak berubah** dan kode front-end tidak perlu diubah. Jumlah fungsi sekarang 9 (admins, auth, foto, laporan, log, proyek, s, upload, visit). Untuk fitur API baru berikutnya, tambahkan handler ke `handlers/` + daftarkan di `api/s.js` dan `vercel.json`, jangan membuat file baru di `api/`.

## v4.6 — MONITORING KONDISI LAPANGAN
**Admin → Monitor Lapangan** (`assets/admin-lapangan.js`): laporan harian per proyek (tanggal, jumlah pekerja, cuaca, material, alat, K3, kondisi kerja Lancar/Terhambat/Berhenti, kendala). Papan ringkasan (jumlah Lancar/Terhambat/Berhenti/Belum dilapor ≥3 hari), tabel proyek berjalan diurutkan dari yang paling bermasalah, tombol Lapor cepat, dan 15 laporan terbaru yang dapat dihapus.
**Publik → kartu "Kondisi Lapangan"** (`assets/pub-lapangan.js/css`, grup "Peringatan & operasional"): lampu lalu lintas per proyek dari laporan 30 hari terakhir; hanya menampilkan kondisi, cuaca, pekerja, dan waktu — tanpa material/alat/K3/kendala.
**API** `handlers/lapangan.js` (lewat router `api/s.js`, tetap 9 fungsi Vercel): `GET ?publik=1` publik; selebihnya khusus admin & dibatasi wilayah, tanggal tak boleh di masa depan, tercatat di log. Data `lapangan.json` (maks 3000). Cache `pantas-v4-08`.

## v4.7 — PERINGATAN LAPANGAN DI DASHBOARD ADMIN
Daftar **"Perlu dikerjakan"** di dashboard (superuser & admin) kini otomatis memuat peringatan dari Monitor Lapangan dan Agenda Kunjungan: proyek terhambat/berhenti, pelanggaran K3, alat rusak, material habis (dari laporan ≤3 hari), proyek berjalan yang belum dilaporkan ≥3 hari, serta kunjungan terlewat / dijadwalkan hari ini. Tiap baris membuka menu terkait. Mengikuti wilayah admin. (`assets/admin-ui.js`, gaya `.tg.secondary`). Cache `pantas-v4-09`.

## v4.8 — PETA PANAS KONDISI LAPANGAN (admin)
Di **Monitor Lapangan** ditambahkan kartu "Peta panas kondisi 14 hari": baris per proyek, kolom per hari, warna sel menurut kondisi kerja (hijau Lancar, oranye Terhambat, merah Berhenti, abu-abu tidak ada laporan; tooltip berisi kondisi, pekerja, cuaca), plus jumlah hari hujan dan rata-rata pekerja. Dihitung dari laporan yang ada (`assets/admin-lapangan.js`). Cache `pantas-v4-10`.

## v4.9 — EKSPOR DATA (admin)
Menu **Ekspor Data**: unduh CSV (UTF-8 + BOM, pemisah `;`, terbuka rapi di Excel) untuk Data Proyek, Laporan Lapangan, Agenda Kunjungan, dan Laporan Warga, sesuai wilayah admin. Sel teks berawalan `= + - @` diberi tanda kutip agar aman dari injeksi rumus (angka negatif tidak diubah). File: `assets/admin-ekspor.js`. Cache `pantas-v4-11`.

## v4.10 — Foto bukti lapangan

Laporan harian **Monitor Lapangan** kini bisa dilampiri satu foto bukti (opsional).

- Admin: kolom *Foto bukti* di form laporan lapangan (kamera belakang di ponsel). Foto dikompres di browser (maks. 1280 px, JPEG ≤ 800 KB) dan ada pratinjau sebelum dikirim.
- Daftar laporan terbaru menampilkan thumbnail; klik untuk membuka ukuran penuh. Tabel proyek menampilkan tautan "foto".
- API `handlers/lapangan.js`: `POST` menerima `foto` (data URL jpeg/png/webp, maks. 900 KB, dicek ulang lewat magic bytes); `GET ?foto=<id>` hanya untuk admin dalam wilayahnya (header `nosniff`, CSP sandbox, `no-store`); `DELETE` dan pemangkasan data lama ikut menghapus berkas foto.
- Foto **tidak pernah** muncul di endpoint publik `?publik=1`.
- Tidak ada file baru di `api/` (tetap 9 fungsi serverless).
- Service worker: cache `pantas-v4-12`.

## v4.11 — Rekap Mingguan (admin)

Menu baru **Rekap Mingguan**: ringkasan 7 hari terakhir (rentang tanggal bisa diubah) yang disusun otomatis dari data yang sudah ada.

- Isi: rata-rata progres dan jumlah proyek per status, 5 proyek paling tertinggal dari rencana, statistik laporan lapangan (terhambat/berhenti, K3, alat rusak, material habis) beserta daftar masalah terbaru, agenda kunjungan, dan laporan warga.
- Tombol: **Salin**, **WhatsApp** (membuka wa.me dengan teks terisi), dan **Cetak**.
- Murni di browser, tanpa endpoint baru (fungsi serverless tetap 9). Hanya data wilayah admin.
- File: `assets/admin-rekap.js/css`; service worker cache `pantas-v4-13`.

## v4.12 — Proyeksi Selesai (admin)

Menu baru **Proyeksi Selesai**: perkiraan tanggal selesai tiap proyek yang belum 100%, dihitung dari kecepatan progres (selisih progres pada pembaruan pertama dan terakhir di riwayat) lalu dibandingkan dengan target.

- Kolom: progres, kecepatan (%/bulan), perkiraan selesai, target, selisih hari, status (Sesuai target / Berisiko ≤30 hari / Melewati target / Data belum cukup).
- Filter per status dan urutan (paling terlambat, sisa pekerjaan, nama). Proyek dengan target sudah lewat dan tanpa kemajuan dianggap melewati target.
- Murni di browser, tanpa endpoint baru (fungsi serverless tetap 9); hanya proyek wilayah admin.
- File: `assets/admin-proyeksi.js`; service worker cache `pantas-v4-14`.

## v4.13 — Kinerja Pelaksana (admin)

Menu baru **Kinerja Pelaksana**: rapor per kontraktor/pelaksana.

- Kolom: jumlah proyek, selesai, terlambat, deviasi rata-rata terhadap rencana, persentase laporan lapangan lancar (30 hari), total nilai, dan skor 0–100.
- Skor = 50% ketepatan progres, 30% proyek tidak terlambat, 20% kelancaran lapangan (tanpa laporan lapangan, bobot dibagi ulang ke dua komponen pertama). Indikator bantu, bukan penilaian resmi.
- Cari nama pelaksana dan urutkan (skor, terlambat, nilai, nama). Proyek tanpa nama pelaksana dikelompokkan sebagai "(Belum diisi)".
- Murni di browser, tanpa endpoint baru (fungsi serverless tetap 9); hanya wilayah admin.
- File: `assets/admin-pelaksana.js`; service worker cache `pantas-v4-15`.

## v4.14 — Peta Operasional (admin)

Menu baru **Peta Operasional**: semua proyek wilayah admin di satu peta (Leaflet, sudah dimuat di admin).

- Warna penanda = status proyek; cincin merah putus-putus = laporan lapangan terbaru (≤ 7 hari) terhambat/berhenti; titik oranye = laporan warga yang belum selesai/ditolak.
- Ketuk penanda untuk ringkasan (progres, rencana, kondisi lapangan) dan tombol **Buka proyek** (form edit). Tiga saklar lapisan: Proyek, Kondisi lapangan, Laporan warga.
- Tanpa endpoint baru (fungsi serverless tetap 9); hanya data wilayah admin. Bila pustaka peta gagal dimuat, tampil pesan, bukan error.
- File: `assets/admin-peta.js/css`; service worker cache `pantas-v4-16`.

## v4.15 — Memo Internal (admin)

Menu baru **Memo Internal**: catatan antar-petugas per proyek (serah-terima, kontak mandor, hal yang perlu ditindaklanjuti).

- Tulis memo (maks. 500 karakter) per proyek, filter per proyek, cari isi/penulis, **sematkan** memo penting (tampil paling atas).
- Hanya terlihat oleh admin dalam wilayahnya; **tidak pernah** tampil di situs publik. Anonim mendapat 401. Hapus hanya oleh penulis atau superuser. Aktivitas tercatat di Log.
- API: `handlers/memo.js` (data `memo.json`, maks. 2000), lewat router `api/s.js` dan rewrite `/api/memo` di `vercel.json`. Tidak ada file baru di `api/` (tetap 9 fungsi).
- File: `assets/admin-memo.js/css`; service worker cache `pantas-v4-17`.

## v4.16 — Realisasi Anggaran (admin)

Menu baru **Realisasi Anggaran**: catat termin pembayaran per proyek (Rp juta) dan bandingkan serapan dengan progres fisik.

- Ringkasan: total nilai, terbayar, serapan, jumlah proyek perlu dicek. Tabel per proyek dengan status: **Wajar**, **Bayar mendahului fisik** (serapan > progres + 10 poin), **Melebihi nilai kontrak**, **Nilai kosong**.
- Klik "Termin" pada proyek untuk menambah (tanggal tidak boleh di masa depan, jumlah > 0) atau menghapus catatan pembayaran (pencatat atau superuser). Aktivitas masuk Log.
- Hanya admin dalam wilayahnya; tidak tampil di situs publik; anonim mendapat 401.
- API: `handlers/anggaran.js` (data `anggaran.json`, maks. 3000) lewat router `api/s.js` + rewrite `/api/anggaran` di `vercel.json`. Fungsi serverless tetap 9.
- File: `assets/admin-anggaran.js/css`; service worker cache `pantas-v4-18`.

## v4.17 — Serah Terima PHO/FHO (admin)

Menu baru **Serah Terima**: daftar periksa 7 butir per proyek — uji fungsi, dokumen as-built, foto dokumentasi 100%, laporan akhir, berita acara PHO, masa pemeliharaan, berita acara FHO.

- Centang/lepas butir; tiap butir mencatat tanggal dan petugas. Bilah kemajuan dan lencana n/7 per proyek.
- Filter: Sudah 100%, Mendekati (≥90%), Daftar lengkap, Semua. Peringatan merah bila ada proyek 100% yang daftarnya belum lengkap.
- Hanya admin dalam wilayahnya; tidak tampil di situs publik; anonim 401; butir divalidasi terhadap daftar baku. Aktivitas masuk Log.
- API: `handlers/serah.js` (data `serah.json`) lewat router `api/s.js` + rewrite `/api/serah` di `vercel.json`. Fungsi serverless tetap 9.
- File: `assets/admin-serah.js/css`; service worker cache `pantas-v4-19`.

## v4.18 — Tindak Lanjut (admin)

Menu baru **Tindak Lanjut**: daftar tugas per proyek dengan penanggung jawab dan tenggat (mis. "minta dokumen as-built", "perbaiki pagar proyek").

- Tambah tugas (proyek, judul, tenggat, penanggung — bawaan: pengguna sendiri); centang untuk menyelesaikan/membuka lagi; hapus oleh pembuat atau superuser.
- Filter: Terbuka, Terlambat, Milik saya, Selesai. Tugas terlambat disorot merah; **lencana merah di menu** menunjukkan jumlah tugas terlambat milik Anda.
- Hanya admin dalam wilayahnya; tidak tampil di situs publik; anonim 401. Aktivitas masuk Log.
- API: `handlers/tindak.js` (data `tindak.json`, maks. 2000) lewat router `api/s.js` + rewrite `/api/tindak` di `vercel.json`. Fungsi serverless tetap 9.
- File: `assets/admin-tindak.js/css`; service worker cache `pantas-v4-20`.

## v4.19 — Dashboard terhubung ke modul baru

Daftar **Tugas Hari Ini** di dashboard admin kini juga menampilkan (klik untuk langsung ke menunya):

- tugas **Tindak Lanjut** yang melewati tenggat (khusus milik Anda bila ada, jika tidak jumlah keseluruhan);
- proyek yang **pembayaran mendahului progres fisik** (Realisasi Anggaran, selisih > 10 poin);
- proyek 100% yang **daftar Serah Terima**-nya belum lengkap.

Hanya mengubah `assets/admin-ui.js` (tiga pemanggilan API tambahan, gagal-aman bila endpoint tidak tersedia); service worker cache `pantas-v4-21`.
