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
