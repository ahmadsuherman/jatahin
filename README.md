# Jatahin

Web app budgeting harian berbahasa Indonesia. Aplikasi menyediakan login Google, periode jatah dengan tanggal pilihan pengguna, pengeluaran rutin, checklist pembayaran, nominal aktual, pengeluaran tambahan, laporan, dan riwayat. Font Inter di-host otomatis oleh Next.js.

## Menjalankan aplikasi

Gunakan Node.js minimal 22.14.0 (Node.js 22/24 direkomendasikan) dan MySQL 8.0.16 atau lebih baru. Persiapan rilis memakai dukungan TypeScript bawaan Node.js. Constraint CHECK membutuhkan versi tersebut.

```sh
npm ci
cp .env.example .env
```

Isi `.env` dengan koneksi database dan kredensial OAuth milikmu:

- `DATABASE_URL`: koneksi MySQL untuk database khusus Jatahin.
- `AUTH_SECRET`: secret minimal 32 karakter; buat dengan `openssl rand -base64 32`.
- `AUTH_GOOGLE_ID` dan `AUTH_GOOGLE_SECRET`: OAuth client bertipe Web application.
- `AUTH_URL`: origin aplikasi; lokal `http://localhost:3000`.
- `SITE_URL`: origin publik website untuk canonical, sitemap, dan tautan berbagi, misalnya domain HTTPS milikmu. Kosongkan selama penggunaan lokal.

Daftarkan callback Google lokal `http://localhost:3000/api/auth/callback/google`. Saat deployment, gunakan origin HTTPS dan callback pada origin tersebut. Jangan commit `.env` atau membagikan secret.

Buat database terlebih dahulu, lalu jalankan:

```sh
npm run db:migrate
npm run dev
```

Buka http://localhost:3000. Tanpa konfigurasi lengkap, halaman masuk tersedia dengan tombol login dinonaktifkan. Tidak ada akun demo, seed, atau data contoh pada aplikasi produksi.

Urutan pemakaian: masuk lalu buat periode jatah dari Beranda dengan **Jatah untuk periode ini**, tanggal mulai, dan tanggal akhir. Tambahkan pengeluaran rutin dan pilih **Terapkan ke periode jatah ini** jika periode berjalan belum memiliki target. Pengeluaran rutin yang sudah tersedia saat periode dibuat langsung menjadi target harian sejak tanggal mulai periode, termasuk tanggal lampau. Centang pembayaran di Hari Ini dan sesuaikan aktual jika perlu. Gunakan Riwayat untuk mencatat pembayaran rutin pada tanggal sebelumnya. Pengeluaran tambahan dicatat melalui Tambah atau Riwayat untuk tanggal lampau.

## Keputusan data

- Nominal tersimpan sebagai integer rupiah, maksimum Rp2.147.483.647 per nilai. Saldo negatif diperbolehkan sebagai hasil perhitungan.
- Tanggal cycle memakai MySQL DATE, dengan akhir eksklusif. Cycle berlangsung 1–62 hari dan tidak boleh bertumpuk untuk user yang sama.
- Tanggal budgeting mengikuti Asia/Jakarta. Timestamp audit memakai UTC. Operasi kalender tidak bergantung pada zona waktu mesin server.
- Pengaturan tanggal gajian sudah dihapus dari alur pengguna. `users.paydayDay` dan `cycles.paydaySnapshot` tetap dipertahankan beserta CHECK constraint-nya untuk kompatibilitas data produksi. Tidak ada migrasi, DROP, atau pembaruan massal data. Periode baru tidak membaca `paydayDay`; karena `paydaySnapshot` masih wajib, nilainya diisi dengan tanggal dalam bulan dari `endsOn` sebagai nilai kompatibilitas, tanpa pengaruh pada logika periode.
- Deposit adalah **Jatah untuk periode ini**, yakni uang yang disiapkan sejak tanggal mulai. Tidak ada pemindahan sisa saldo otomatis. Jika mulai di masa lalu, pengeluaran sebelumnya perlu dicatat lewat Riwayat agar saldo sesuai.
- Sebelum cycle dibuat, pengguna wajib mencentang persetujuan bahwa deposit dan tanggal periode tidak dapat diubah setelah disimpan; pembayaran dan nominal aktual tetap dapat dikoreksi. Tombol **Saya setuju, mulai periode jatah** aktif setelah dicentang. Perubahan deposit atau tanggal mereset persetujuan. Server memvalidasi persetujuan eksplisit dengan Zod, termasuk jika kontrol browser dilewati. Persetujuan ini tidak menambahkan data atau kolom database.
- Template menyimpan mask hari aktif Senin–Minggu. Target menyimpan snapshot nama, nominal, dan urutan. Edit/arsip template berlaku mulai cycle berikutnya.
- Cycle berjalan yang belum memiliki target dapat diisi dari seluruh template aktif melalui **Terapkan ke periode jatah ini**. Target dimulai sejak tanggal mulai cycle sampai sebelum akhir cycle, mengikuti hari aktif, termasuk tanggal lampau. Penerapan ditolak jika target sudah tersedia, tidak ada template aktif, atau tidak ada hari aktif dalam seluruh cycle. Transaksi dan constraint unik mencegah target duplikat; catatan pengeluaran tambahan tetap tersedia. Target lampau tetap belum dicentang dan nominal aktual kosong sampai pembayaran dicatat melalui Riwayat.
- Pembayaran memerlukan actualAmount dan paidAt secara bersamaan. Pembatalan mengosongkan keduanya. Nilai aktual Rp0 tetap dihitung sebagai pembayaran.
- Saldo = deposit − pembayaran rutin aktual − pengeluaran tambahan.
- Jatah aman = floor((saldo − sisa anggaran rutin) / hari tersisa). Target hari sebelumnya yang belum dicatat tetap disisihkan; hari ini termasuk. Cycle selesai menghasilkan null, bukan pembagian dengan nol. Nilai negatif tetap terlihat.
- Mutasi hanya menerima userId dari sesi. Semua Server Action memvalidasi input dengan Zod. Service memeriksa kepemilikan resource dan batas tanggal.
- Transaksi serializable mengunci user sebelum mutasi budgeting. Kunci idempotensi melindungi pembuatan cycle dan tambahan dari request ulang. Penggunaan ulang kunci dengan data berbeda ditolak. Target/tambahan memakai version untuk menolak perubahan dari tab yang sudah kedaluwarsa.
- Auth.js memakai provider Google saja dan sesi JWT. Identitas akun memakai Google subject, dengan email terverifikasi. Database tidak menyimpan access token Google. Tidak ada fitur pencabutan seluruh sesi pada MVP.

## Pemeriksaan

```sh
npm run db:validate
npm run typecheck
npm run lint
npm test
npm run build
```

Unit test memakai node:test dan node:assert bawaan Node. Fixture hanya berada dalam test. Pengujian meliputi hari aktif, akhir eksklusif, tahun kabisat, periode dengan tanggal pilihan pengguna, snapshot, pergantian hari Jakarta, nominal aktual, pengeluaran tambahan, target tertunggak, defisit, safe integer, dan validasi pengurutan pengeluaran.

Uji integrasi harus menggunakan database terpisah dengan nama **jatahku_test**. Test membuat fixture, menjalankan service transaksi sungguhan, lalu membersihkan fixture miliknya. Jangan arahkan pada database aplikasi.

```sh
DATABASE_URL='mysql://USER:PASSWORD@127.0.0.1:3307/jatahku_test' npm run db:migrate
DATABASE_URL='mysql://USER:PASSWORD@127.0.0.1:3307/jatahku_test' npm run test:integration
```

Test integrasi meliputi request concurrent, idempotensi, penolakan cycle bertumpuk, isolasi user, perubahan nominal, konflik versi, rollback transaksi, dan constraint MySQL. Pengurutan memeriksa seluruh daftar aktif milik pengguna di dalam transaksi: ID asing, duplikat, arsip, dan daftar kedaluwarsa ditolak. Pengurutan tidak mengubah snapshot target harian yang sudah dibuat.

Untuk build produksi, jalankan `npm run build` lalu `npm start`. Konfigurasi OAuth dan database tetap wajib untuk penggunaan sungguhan.

## Stack dan fase berikutnya

Next.js 15 App Router, React/React DOM 19.1.9 yang dikunci untuk kompatibilitas, TypeScript strict, MySQL 8, Prisma 6, Auth.js v5 (rilis beta upstream), Tailwind 3, Framer Motion, Zod, dan date-fns. Tailwind 3 dipakai agar design token eksplisit tersedia dalam tailwind.config.ts. Dependency transitif postcss dan deepmerge-ts diperbarui melalui overrides untuk menutup advisory tanpa mengganti stack. Integrasi feedback menambahkan library resmi `google-auth-library` untuk menandatangani autentikasi service account dan memperbarui token; penulisan Google Sheets memakai REST melalui fetch bawaan.

Design token mencakup warna semantik light/dark, font Inter, radius panel, dan shadow. Theme mengikuti preferensi sistem sampai user memilih sendiri. Layout mobile menggunakan safe-area dan mendukung keyboard. MotionConfig menghormati prefers-reduced-motion.

Fase 2: dashboard target vs aktual, progress dan insight anggaran. Fondasi PWA kini mencakup manifest, ikon install, dan service worker khusus push. Fase 3 berikutnya: offline fallback publik, transisi halaman, count-up saldo, dan polish animasi. Data pribadi dan respons autentikasi tidak dimasukkan ke cache offline publik.

Uji browser opsional tersedia melalui `npm run test:browser`, sesudah build. Runner memakai Playwright dari lingkungan pengujian, tanpa menambahkannya ke dependency aplikasi. Jika tidak tersedia sebagai module lokal, isi `PLAYWRIGHT_MODULE_PATH` dengan path entry module Playwright dan `BROWSER_EXECUTABLE_PATH` dengan executable Chrome/Chromium. `DATABASE_URL` wajib menunjuk `jatahku_test`; port pengujian default 3101 dapat diubah melalui `BROWSER_TEST_PORT`.

Runner membuat user fixture dan sesi JWT sementara khusus proses pengujian, menjalankan onboarding, template, cycle, pembayaran, perubahan aktual, tambahan berulang, edit, hapus, dan pembatalan pembayaran. Runner juga memeriksa metadata SEO, sitemap, gambar Open Graph, noindex halaman pribadi, tampilan mobile halaman publik, format input uang, posisi kursor, reset form, batas nominal, penyimpanan integer, dan urutan tanggal target harian. Screenshot disimpan di `artifacts/phase-1`; fixture database dibersihkan setelah pengujian. Pengujian ini tidak menghubungi Google OAuth. Alur OAuth sungguhan tetap membutuhkan kredensial Google milik aplikasi.

Status simpan form dikelola terpisah dari transisi router agar tombol selesai setelah respons Server Action diterima. Isian dipertahankan jika validasi gagal. Prefetch navigasi dinonaktifkan untuk halaman budgeting; data dimuat saat halaman dibuka.

## SEO dan input nominal

Halaman utama `/` selalu publik dan merespons HTTP 200, termasuk bagi pengguna yang sudah masuk. Dashboard dipindahkan ke `/beranda` dan tetap memerlukan autentikasi. Login serta pembuatan/penerapan cycle mengarah ke `/beranda`. Halaman `/tentang` merespons HTTP 200 sebagai penjelasan publik tentang Jatahin, periode jatah, dan rumus saldo/jatah aman. Homepage tetap ringkas, sementara panduan langkah demi langkah tersedia di `/cara-pakai`. Kelima halaman publik dicantumkan dalam sitemap.

Halaman publik terdiri dari `/` (pengenalan singkat Jatahin), `/tentang` (penjelasan aplikasi dan rumus), `/cara-pakai` (panduan dan pertanyaan umum), `/kebijakan-privasi` (pemrosesan data), dan `/changelog` (versi dan pembaruan). Masing-masing memiliki judul, deskripsi, canonical, Open Graph, dan Twitter yang sesuai. Halaman utama menyediakan structured data WebSite dengan nama Jatahin; tidak ada rating atau ulasan buatan. `/sitemap.xml` memuat lima URL canonical tersebut ketika `SITE_URL` diisi dengan origin publik. Origin lokal atau konfigurasi kosong memakai noindex; login dan seluruh halaman anggaran selalu noindex. Autentikasi melindungi catatan pribadi, bukan tag SEO saja.

Untuk deployment `jatahin.com`:

1. Set `SITE_URL=https://jatahin.com` dan `AUTH_URL=https://jatahin.com` pada environment produksi, lalu build dan deploy ulang. OAuth Google tetap menggunakan callback `https://jatahin.com/api/auth/callback/google`; pemindahan dashboard tidak mengubah callback.
2. Buka `https://jatahin.com/` tanpa login dan pastikan halaman publik muncul dengan HTTP 200. Periksa tidak ada `noindex` pada HTML atau header `X-Robots-Tag` dari hosting/CDN. Pastikan aturan WAF tidak memblokir crawler Google. Gunakan Uji URL Aktif di Search Console untuk memeriksa akses crawler sebenarnya; user-agent Googlebot dalam test lokal bukan verifikasi Googlebot sungguhan.
3. Di properti Search Console untuk domain yang benar, kirim `https://jatahin.com/sitemap.xml`, inspeksi `https://jatahin.com/`, lakukan Uji URL Aktif, lalu minta pengindeksan. Hasil indexing dan peringkat tetap diputuskan Google; perubahan kode tidak menjamin posisi pertama.
4. Gunakan domain canonical yang konsisten pada profil sosial dan tautan showcase. Jika hosting melayani `www.jatahin.com`, konfigurasikan redirect permanen ke `https://jatahin.com` pada hosting. Jangan mengalihkan berdasarkan Host header yang belum divalidasi dalam aplikasi.

Kebijakan Privasi mencerminkan fitur yang tersedia: Google login, catatan manual, cookie sesi dan tema, serta masukan berikut nama/email yang dikirim ke Google Sheets. Kontak sementara adalah Pengelola Jatahin melalui formulir Masukan lainnya di Profil; pengelola harus memantau dan menindaklanjuti permintaan tersebut. Pastikan integrasi feedback aktif sebelum mengandalkan kanal ini, dan lengkapi nama pengelola serta email publik ketika tersedia. Halaman tidak menjanjikan keamanan mutlak, sertifikasi, masa retensi tertentu, atau penghapusan akun otomatis yang belum tersedia. Tautannya tersedia di halaman masuk, footer publik, dan Profil. Perubahan penyedia, analitik, atau praktik penyimpanan harus disertai pembaruan kebijakan.

Browser check memeriksa HTTP 200 tanpa login, metadata setiap halaman, JSON-LD, redirect lama, sitemap, perlindungan `/beranda`, pengalihan pengguna yang sudah masuk, noindex saat SITE_URL kosong, serta tata letak light/dark pada lebar 320–1440px. Screenshot halaman publik disimpan di `artifacts/seo`.

Semua input uang menampilkan pemisah ribuan saat diketik, misalnya `5000000` menjadi `5.000.000`. Form mengirim digit tanpa pemisah; server tetap memvalidasi integer rupiah dengan Zod. Nominal negatif, notasi eksponen, dan pecahan koma ditolak; batas per nilai tetap Rp2.147.483.647. Target harian pada detail riwayat cycle diurutkan dari tanggal paling awal ke paling akhir.

## Identitas Jatahin dan Kiki

Nama aplikasi, metadata SEO, gambar berbagi, dan nama paket menggunakan Jatahin. Akun dan catatan memakai database yang sama; nama database aplikasi pada DATABASE_URL tidak perlu diganti. Database pengujian terpisah tetap menggunakan jatahku_test. Preferensi tema lama dipindahkan otomatis ke jatahin-theme.

Kiki adalah kucing oren gemuk pembawa rantang. Pembayaran rutin yang berhasil disimpan memicu satu animasi suap. Pembatalan, edit nominal, dan request yang gagal tidak memicu suap. Jika beberapa pembayaran disimpan berurutan, suap masuk antrean. Ketika Kiki berada di luar layar, reaksi singkat muncul di atas navigasi agar suap tetap terlihat. Kondisi kekenyangan dihitung per tanggal: total pembayaran aktual ditambah pengeluaran tambahan dibandingkan dengan seluruh target rutin tanggal tersebut. Aktual yang sama dengan target tetap tenang. Ekspresi mengikuti data tersimpan dan diperbarui setelah koreksi atau pembatalan.

Ilustrasi Kiki dibuat dengan SVG dan dianimasikan memakai Framer Motion. Preferensi reduced motion menampilkan pose makan tanpa gerakan dan mengikuti perubahan preferensi perangkat. Favicon memakai wajah Kiki; Apple touch icon memakai Kiki dengan rantang. Ikon ini belum menambahkan service worker atau kemampuan offline.

Semua halaman berada dalam kerangka maksimal 420px, satu kolom, termasuk halaman masuk dan halaman publik. Pada tablet dan desktop kerangka berada di tengah; bottom navigation mengikuti lebarnya. Font Inter, tema light/dark, dan safe-area iOS tetap digunakan. Browser check menguji lebar 320, 390, 768, dan 1440px, ikon, branding, migrasi tema, animasi sukses, keadaan kekenyangan, serta reduced motion.

### Ekspresi Kiki

Daftar ekspresi ada di `src/domain/kiki-mood.ts` dan gambarnya di `src/components/mascot/kiki-head.tsx`. Beranda memilih satu ekspresi dengan urutan: sedih (3 hari tanpa catatan), cemas (jatah periode terlewati), kekenyangan (target hari ini terlewati), menunggu (kemarin tanpa catatan), bangga (7 hari berturut-turut mencatat), senang (semua rutin hari ini selesai), mengantuk (21.00–05.00 WIB), pesta (hari besar), lalu biasa. Hari mencatat dihitung dari pembayaran, pengeluaran tambahan, dan setoran di periode berjalan. Mengetuk Kiki memunculkan ekspresi sayang sebentar.

Pengingat harian memakai ekspresi senang, biasa, menunggu, atau sedih sesuai catatan terakhir. Admin memilih ekspresi sendiri di Kirim notifikasi. Gambar notifikasinya ada di `public/icons/kiki/<id>.png`; id baru juga harus ditambahkan ke `public/sw.js`.

## Panduan Kiki dan setup cycle

Beranda menampilkan arahan Kiki ketika cycle berjalan belum memiliki target, beserta tombol **Tambah rutinitas** atau ringkasan target dan tombol **Terapkan ke periode jatah ini**. Halaman template menyediakan aksi yang sama sehingga pengguna dapat menyusun beberapa rutinitas sebelum menerapkannya. Beranda tetap menyediakan **Kelola rutinitas** setelah setup. Hari tanpa jadwal tidak menampilkan arahan setup jika cycle sudah memiliki target pada tanggal lain.

Tutorial Kiki menjelaskan lima langkah: jatah dan periode, pengeluaran rutin, pembayaran dan tambahan, jatah aman, lalu penyembunyian nominal. Tutorial otomatis muncul bagi akun yang belum pernah menyelesaikan/melewati panduan dan belum memiliki target pada cycle mana pun. Akun yang sudah memiliki target tidak mendapatkan tutorial otomatis; semuanya dapat membuka ulang **Panduan Kiki** di Profil.

Selesai dan Lewati menyimpan `users.onboardingSeenAt` di database, sehingga berlaku lintas perangkat. Membuka ulang panduan tidak mengganti waktu pertama tersebut. Saat penyimpanan gagal, tutorial menampilkan pesan dan memungkinkan percobaan ulang. Modal memakai dialog native dengan fokus terkunci di dalamnya, Escape untuk melewati, fokus kembali ke tombol pembuka, serta dukungan reduced motion, tema, dan safe-area. Tidak ada library tambahan.

Jalankan `npm run db:generate` dan `npm run db:migrate` sebelum menjalankan versi ini pada environment lain. Migrasi hanya menambah kolom timestamp nullable pada users; data cycle dan rutinitas tetap tersedia. Pengujian tambahan meliputi batas tanggal, hari aktif, penerapan concurrent, snapshot pembayaran, isolasi akun, validasi server, status panduan lintas sesi, tombol lanjut/kembali/lewati/selesai, kegagalan koneksi, dan tampilan mobile.

## Pengumuman berjalan

Teks pengumuman disimpan di tabel `announcements` dan dikelola di **Pengaturan → Pengumuman**. Halaman itu hanya terbuka untuk satu akun Google yang emailnya sama dengan `ADMIN_EMAIL`; akun lain mendapat halaman tidak ditemukan, dan setiap aksi memeriksa akses yang sama di server. Tanpa `ADMIN_EMAIL`, tidak ada admin. Mengubah `ADMIN_EMAIL` perlu memulai ulang aplikasi, sedangkan mengubah pengumuman tidak perlu deploy. Jalankan `npm run db:migrate` sebelum memakai versi ini. Jika database bermasalah, halaman tetap terbuka tanpa pengumuman.

## Hiasan hari besar

Latar dan ucapan hari besar di Beranda dan halaman utama disimpan di tabel `festive_events` dan dikelola di **Pengaturan → Hiasan hari besar** oleh akun `ADMIN_EMAIL` yang sama. Migrasi sudah mengisi jadwal awal; tanggal Ramadan dan Idulfitri 2027 masih perkiraan, jadi sesuaikan setelah sidang isbat. Acara bertanggal tetap dapat diulang setiap tahun, sedangkan Imlek, Ramadan, dan Idulfitri perlu dibuat per tahun. Ucapan boleh memuat `{tahun}` dan `{ke}` (usia kemerdekaan). Gambarnya dipilih dari daftar di `src/domain/events.ts`; menambah gambar baru perlu mengubah kode di `src/features/events/event-backdrop.tsx`. Jika tabel belum ada atau database bermasalah, halaman tetap terbuka tanpa hiasan.

## Kirim notifikasi dari admin

Akun `ADMIN_EMAIL` dapat mengirim push notification dari **Pengaturan → Kirim notifikasi** ke semua perangkat yang menyalakan Pengingat Kiki. Fitur ini memakai kunci VAPID yang sama dengan pengingat dan langsung terkirim tanpa menunggu cron. **Coba ke perangkatku dulu** hanya mengirim ke perangkat admin sendiri. Satu pengiriman berjalan paling lama 20 detik; perangkat yang belum terkirim dapat dilanjutkan dari riwayat, dan yang sudah menerima tidak dikirimi lagi. Riwayat disimpan 30 hari di `push_broadcasts`. Halaman tujuan dibatasi oleh daftar di `src/domain/broadcast.ts` dan `public/sw.js`; keduanya harus sama.

Notifikasi dan email memakai pustaka template yang sama di `src/domain/message-templates.ts`: ajakan kembali, pengingat, ucapan selamat, dan kabar. Bagian `[kurung siku]` bawaan template wajib diganti sebelum bisa dikirim.

## Pengguna dan akun nonaktif

**Pengaturan → Pengguna** (khusus `ADMIN_EMAIL`) mengelompokkan akun dari `users.lastActiveAt`, yang diperbarui paling sering sekali per jam saat aplikasi dipakai: **Aktif** 7 hari terakhir, **Jarang aktif** 8–30 hari, **Tidak aktif** lebih dari 30 hari. Batasnya ada di `src/domain/user-activity.ts`. Untuk akun lama, migrasi mengisinya dari perubahan akun atau catatan terakhir. Halaman detail hanya menampilkan jumlah dan waktu, bukan nominal atau isi catatan.

Menonaktifkan akun wajib memakai alasan 10–300 karakter yang dibaca pengguna. Akun nonaktif tetap bisa masuk dengan Google, tetapi setiap halaman aplikasi mengarah ke `/akun-nonaktif`; aksi, Akses API, push, dan email juga ditolak di server. Pemeriksaannya ada di `requireUser`/`actionUser`, jadi berlaku langsung untuk sesi yang sedang terbuka. Catatan tidak dihapus. Akun admin tidak bisa dinonaktifkan.

## Kirim email

**Pengaturan → Kirim email** mengirim ke satu kelompok atau satu pengguna lewat SMTP. Isi variabel berikut di server, lalu restart:

| Variabel | Fungsi |
| --- | --- |
| `SMTP_HOST` | Server pengirim, misalnya `smtp.hostinger.com`. |
| `SMTP_PORT` | `465` (SSL, bawaan) atau `587` (STARTTLS). |
| `SMTP_USER` | Alamat kotak email, misalnya `contact@jatahin.com`. |
| `SMTP_PASSWORD` | Password kotak email tersebut. |
| `EMAIL_FROM` | Opsional, jika alamat pengirim berbeda dari `SMTP_USER`. |

Pastikan SPF, DKIM, dan DMARC domain aktif agar email tidak masuk Spam, dan perhatikan batas kirim harian paket emailmu. Satu pengiriman berjalan paling lama 20 detik; sisanya dilanjutkan dari riwayat, dan yang sudah menerima tidak dikirimi lagi. Jika login atau koneksi SMTP bermasalah, antrean berhenti tanpa menghabiskan percobaan. Email ke pengguna hanya bisa dikirim jika `SITE_URL` bukan localhost; **Coba ke emailku dulu** tetap bisa dari localhost.

Badan email disusun di `src/domain/email-layout.ts`: hero dengan ilustrasi Kiki per template, isi dari admin, contoh atau langkah, fitur, dan tips. Ilustrasi dan ikonnya berupa PNG di `public/icons/email` yang dilampirkan di dalam email, karena Gmail tidak menampilkan SVG. Template baru membutuhkan `hero-<id>.png` berukuran 1120×500 dengan latar transparan; `tests/email.test.ts` gagal jika gambarnya belum ada.

Setiap email memuat tautan berhenti yang ditandatangani dengan `AUTH_SECRET` (mengganti secret membuat tautan lama tidak berlaku) serta tombol berhenti bawaan Gmail dan Apple Mail. Pengguna dapat menyalakannya lagi di **Pengaturan → Pengingat Kiki**. Riwayat disimpan 90 hari di `email_campaigns`. Nodemailer dipaksa ke versi yang sudah ditambal lewat `overrides`, karena `next-auth` masih meminta versi lama untuk login email yang tidak dipakai Jatahin.

## Tabungan bersama

Pemilik target membuat tautan undangan dari halaman target. Tautan berlaku 7 hari untuk satu orang, hanya hash-nya yang disimpan, dan tautan baru menggantikan yang belum dipakai. Satu tabungan paling banyak lima orang. Jatah nabung harian adalah sisa target dibagi rata; setiap anggota hanya melihat bagiannya di checklist, dan hanya setorannya sendiri yang mengurangi saldo periodenya. Setoran hanya bisa dihapus atau diubah oleh pencatatnya, dan penarikan dibatasi pada bagian sendiri. Hanya pemilik yang dapat mengubah, mengarsipkan, mengundang, atau mengeluarkan anggota. Setoran anggota yang keluar tetap tercatat di tabungan dan di periode lamanya.

## Feedback ke Google Spreadsheet

Menu Profil menyediakan section **Masukan untuk Jatahin** dengan kategori Saran fitur, Lapor masalah, dan Masukan lainnya. Pesan harus berisi 10–2.000 karakter setelah whitespace di awal dan akhir dibersihkan. Server mengambil nama dan email dari akun yang sedang masuk; data anggaran tidak dikirim. Form menjelaskan bahwa nama dan email ikut disimpan untuk tindak lanjut.

Siapkan integrasi sekali sebagai pengelola:

1. Aktifkan [Google Sheets API](https://console.cloud.google.com/apis/library/sheets.googleapis.com) pada project Google Cloud.
2. Buat service account melalui **IAM & Admin → Service Accounts**, lalu buat key JSON. Service account tidak memerlukan role tambahan pada project untuk menulis spreadsheet yang dibagikan kepadanya.
3. Buat spreadsheet dan tab **Feedback**. Isi header kolom A–E: **Waktu (UTC)**, **Jenis masukan**, **Pesan**, **Nama**, **Email**.
4. Bagikan spreadsheet kepada alamat `client_email` service account sebagai **Editor**. Spreadsheet tidak perlu dibuka untuk publik.
5. Isi empat variabel berikut di `.env` atau pengaturan environment deployment, lalu restart aplikasi:

| Variabel                             | Nilai                                                                   |
| ------------------------------------ | ----------------------------------------------------------------------- |
| `GOOGLE_FEEDBACK_SPREADSHEET_ID`     | ID di antara `/d/` dan `/edit` pada URL spreadsheet, bukan URL lengkap. |
| `GOOGLE_FEEDBACK_SHEET_NAME`         | Nama tab tujuan; default `Feedback`. Tab harus sudah ada.               |
| `GOOGLE_SERVICE_ACCOUNT_EMAIL`       | Nilai `client_email` dari key JSON.                                     |
| `GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY` | Nilai `private_key` dari key JSON, termasuk pembuka dan penutup PEM.    |

Private key dapat ditulis di dalam tanda kutip dengan pemisah baris literal `\n`; server mengubahnya menjadi newline. Kredensial ini berbeda dari `AUTH_GOOGLE_ID` dan `AUTH_GOOGLE_SECRET` untuk login. Seluruh konfigurasi Google Sheets hanya dibaca di server. Tanpa konfigurasi lengkap dan private key RSA yang valid, section menampilkan status sedang disiapkan dan form dinonaktifkan.

Baris ditambahkan melalui [Sheets values.append](https://developers.google.com/workspace/sheets/api/reference/rest/v4/spreadsheets.values/append) dengan `valueInputOption=RAW`, sehingga pesan yang diawali `=` tetap menjadi teks. Konfirmasi sukses hanya muncul setelah Google melaporkan satu baris ditulis. Saat pengiriman gagal, draft tetap ada di form. Pengiriman tidak diulang otomatis; jika koneksi putus setelah Google menulis, hasil dapat belum diketahui dan pengiriman ulang secara manual dapat membuat baris duplikat.

Unit test menguji validasi, konfigurasi, penulisan literal, konfirmasi penyimpanan, timeout, dan respons gagal tanpa membocorkan kredensial. Browser check memakai key sementara dan respons OAuth/Sheets yang disimulasikan hanya dalam proses test; menguji validasi server, autentikasi bertanda tangan, identitas sesi, draft saat gagal, pengiriman ulang, pencegahan klik ganda, dan reset form. Test tidak menulis spreadsheet sungguhan.

## Push notification dan cron Hostinger

Profil menyediakan **Pengingat Kiki** pukul **12.00 WIB**. Preferensi akun default nonaktif. Mengaktifkannya meminta izin browser hanya setelah pengguna menekan tombol. Izin dan langganan dibutuhkan pada setiap perangkat; pengguna yang sudah mengaktifkan di perangkat lain dapat memilih **Aktifkan di perangkat ini**. Mematikan pengingat menghapus seluruh langganan akun. **Lepaskan perangkat ini** dan logout hanya menghapus langganan perangkat tersebut. Perangkat dibatasi 10 per akun. Menghapus cookie browser tidak menghapus catatan anggaran; langganan push yang tidak lagi dapat dijangkau dibersihkan setelah penyedia memberi 404/410 atau saat tanggal kedaluwarsa lewat.

Pesan mengikuti kapan terakhir pengguna mencatat, tanpa saldo, email, atau rincian anggaran. Mengetuk notifikasi membuka `/hari-ini`; jika sesi habis, pengguna perlu masuk kembali. Preferensi akun berlaku lintas perangkat, tetapi izin browser tetap terpisah. Pesan yang telah diterima layanan push bisa muncul setelah logout/opt-out. Izin yang diblokir harus diubah melalui pengaturan browser/perangkat; aplikasi tidak bisa mengubah izin itu sendiri.

Manifest memakai `display: standalone`, `start_url: /beranda`, dan ikon PNG 192/512. Service worker `/sw.js` hanya menangani push dan klik notifikasi; tidak memiliki fetch handler, CacheStorage, atau cache catatan pribadi. Worker disiapkan ketika Profil dibuka. Untuk iPhone/iPad, tambahkan Jatahin ke Layar Utama, buka dari ikon tersebut, masuk, lalu aktifkan pengingat. Browser yang tidak mendukung push menampilkan penjelasan. Produksi wajib HTTPS; localhost bisa digunakan untuk pengembangan.

### Konfigurasi produksi

1. Deploy kode dan terapkan migrasi `202610040001_push_notifications`. `npm run build:deploy` menjalankan migrasi lalu build; pilih sebagai build command di Hostinger jika tersedia. `postinstall` tetap menghasilkan Prisma Client. Jangan gunakan database pengujian untuk deployment.
2. Isi variabel berikut pada environment Node.js di Hostinger, lalu restart/redeploy:

| Variabel | Fungsi |
| --- | --- |
| `VAPID_PUBLIC_KEY` | Kunci publik untuk mendaftarkan browser; dikirim sebagai prop Profil agar konfigurasi runtime digunakan. |
| `VAPID_PRIVATE_KEY` | Kunci privat pasangan VAPID; hanya dibaca server. |
| `VAPID_SUBJECT` | URL HTTPS pengelola, misalnya `https://jatahin.com`, atau `mailto:` dengan email kontak yang nyata. |
| `CRON_SECRET` | Secret acak minimal 32 karakter untuk autentikasi penjadwal. |

Kunci VAPID dan cron lokal sudah dapat disimpan di `.env` yang tidak dicommit. Gunakan pasangan VAPID yang konsisten saat deployment dan restart; menggantinya membuat browser perlu berlangganan ulang. Untuk environment baru yang belum memiliki kunci, jalankan `npx web-push generate-vapid-keys --json`, lalu simpan hasilnya secara privat. Buat secret cron dengan `openssl rand -hex 32`. Jangan memakai Google OAuth secret sebagai VAPID atau secret cron. `SITE_URL` dan `AUTH_URL` produksi tetap `https://jatahin.com`.

### Menyiapkan Cron Jobs di hPanel

Cron memanggil endpoint **POST** `https://jatahin.com/api/cron/daily-reminder` dengan header `Authorization: Bearer <CRON_SECRET>`. Jangan menaruh secret di query URL. GET ditolak; request tanpa secret yang tepat menerima 401. Endpoint tidak menerima body maupun parameter waktu dari pemanggil.

Agar secret tidak berada di folder publik, buat file konfigurasi curl di direktori privat akun hosting, misalnya `/home/USERNAME/private/jatahin-cron.conf`. Sesuaikan USERNAME dan lokasi berdasarkan akun Hostinger; contoh ini bukan path yang bisa disalin langsung. Beri akses file hanya untuk pemilik akun (mode 600). Isi:

```text
url = "https://jatahin.com/api/cron/daily-reminder"
request = "POST"
header = "Authorization: Bearer GANTI_DENGAN_CRON_SECRET"
connect-timeout = 10
max-time = 35
fail
silent
show-error
```

Pada **Websites → Dashboard → Cron Jobs**, pilih **Custom** dengan command berikut setelah path disesuaikan:

```sh
/usr/bin/curl --config /home/USERNAME/private/jatahin-cron.conf
```

Pastikan lokasi executable curl sesuai hostingmu. Jadwal hPanel memakai UTC. Gunakan **`*/5 5 * * *`**, yaitu setiap lima menit pukul 05.00–05.55 UTC / **12.00–12.55 WIB**. Pengiriman pertama dimulai pukul 12.00; panggilan berikutnya memproses antrean tersisa dan retry. Respons HTTP 200 berisi jumlah antrean, diterima penyedia, gagal, dan langganan yang dihapus. Jika pengujian command dilakukan di luar jam 12.00–12.59 WIB, `outsideWindow: true` adalah hasil normal dan tidak mengirim pesan. Secret yang salah menghasilkan 401; pasangan VAPID belum valid menghasilkan 503. Uji command secara manual sebelum menyimpan jadwal. Lihat [panduan cron Hostinger](https://www.hostinger.com/support/1583465-how-to-set-up-a-cron-job-at-hostinger/).

### Pengiriman dan batas praktis

Antrean memakai constraint unik langganan + tanggal WIB, klaim atomik dengan lease 60 detik, maksimum tiga percobaan, dan jeda retry 5/10/15 menit; `Retry-After` penyedia dihormati. Job memeriksa preferensi lagi sebelum mengirim, menghapus endpoint 404/410, serta membersihkan riwayat pengiriman yang lebih lama dari tujuh hari. Satu request mengambil maksimal 100 langganan/pekerjaan, bekerja dengan lima pengiriman paralel, dan berhenti mengambil pekerjaan baru setelah 20 detik. Jika jumlah perangkat meningkat, pantau CPU, waktu respons dan kapasitas antrean; kebutuhan yang melampaui jendela satu jam memerlukan peningkatan throughput atau penjadwal lebih sering.

`SENT` berarti penyedia push menerima pesan, bukan bukti perangkat menampilkan atau pengguna membacanya. TTL dibatasi sampai akhir jendela pukul 13.00 WIB. Waktu tampilan dipengaruhi koneksi, browser, dan pengaturan OS/Focus. Jika koneksi putus setelah penyedia menerima pesan, hasil bisa belum diketahui; retry dapat mengulang pesan. Tag notifikasi dan topic per tanggal membantu mengganti pesan yang sama tanpa meminta bunyi ulang, tetapi tidak menjamin pengiriman persis satu kali pada semua platform. Aktivasi ulang yang membuat langganan baru dihitung sebagai langganan baru.

Endpoint browser hanya menerima HTTPS dari penyedia push yang dikenal, tanpa kredensial, port khusus, atau redirect. Semua perubahan pengaturan memakai sesi akun dan Zod; caller tidak dapat mengirim userId. Kunci dan URL langganan tidak dicatat dalam log maupun respons cron. Kebijakan Privasi sudah menjelaskan data preferensi, cookie perangkat, langganan, dan penyedia push.

Test otomatis meliputi jadwal/TTL WIB, SSRF dan kunci invalid, VAPID bertanda tangan serta payload terenkripsi, izin ditolak, opt-in/out, dua perangkat, logout, idempotensi cron, recovery lease, retry terbatas, endpoint kedaluwarsa, retensi, manifest, service worker, dan tidak adanya cache data pribadi. Browser test mensimulasikan API izin/PushManager dengan fixture; registrasi service worker nyata tetap diuji. Pengiriman ke penyedia dimock agar test tidak mengirim notifikasi sungguhan. Sesudah deploy, lakukan uji perangkat Android dan iPhone/iPad yang nyata dengan mengaktifkan pengingat dan memeriksa pengiriman cron pukul 12.00 WIB.

## Navigasi liquid glass

Navigasi bawah memakai dock liquid glass dengan lima label yang selalu terlihat, penanda menu aktif yang berpindah, dan tombol Tambah di tengah. Tema terang/gelap menggunakan token `dock`, `dock-highlight`, `dock-tint`, dan `dock-edge` di Tailwind. Animasi mengikuti prefers-reduced-motion; perangkat tanpa backdrop-filter memakai panel solid. Pemeriksaan navigasi dijalankan lewat `npm run test:browser`, dengan screenshot di `artifacts/navigation`.

## Versi aplikasi dan changelog

`/changelog` adalah halaman publik yang menampilkan versi terpasang dan catatan pembaruan dari GitHub Releases. Profil dan footer publik menyediakan tautan versi. Tag stabil memakai format `vMAJOR.MINOR.PATCH`, misalnya `v1.0.0`, `v1.0.1`, dan `v1.1.0`. `package.json.version` adalah metadata paket, bukan sumber nomor versi yang ditampilkan ke pengguna.

`npm run dev` membuat snapshot pengembangan tanpa menghubungi GitHub. Instalasi baru menginisialisasi snapshot tersebut melalui `postinstall`. `npm run build` menjalankan `release:prepare` sebelum Next.js; `build:deploy` tetap menerapkan migrasi kemudian menjalankan build yang sama. Informasi versi disimpan pada `src/generated/releases.json`, diabaikan Git dan disertakan dalam hasil build. Jangan mengedit file ini secara manual. Untuk menjalankan typecheck sebelum dev/build pada checkout baru yang diinstal dengan `--ignore-scripts`, jalankan `node --experimental-strip-types scripts/prepare-release.mjs --initialize` terlebih dahulu.

### Environment rilis

| Variabel | Fungsi |
| --- | --- |
| `GITHUB_REPOSITORY` | Repo sumber tag dan catatan, misalnya `ahmadsuherman/jatahin`. Bisa dideteksi dari origin Git bila tersedia. |
| `GITHUB_TOKEN` | Untuk repo privat: fine-grained personal access token dengan akses hanya repo Jatahin dan permission **Contents: Read-only**. Tidak perlu prefix `NEXT_PUBLIC_`. |
| `APP_RELEASE_TAG` | Tag yang benar-benar dideploy, misalnya `v1.0.0`. Wajib untuk arsip Hostinger tanpa metadata Git. |
| `APP_RELEASE_COMMIT` | Opsional: SHA lengkap commit rilis. Diverifikasi terhadap tag dan terhadap checkout Git bila tersedia. |

Token dibaca hanya oleh proses persiapan build. Snapshot tidak memuat token, identitas penulis, URL repo privat, atau metadata akun GitHub. Catatan GitHub Release yang dipilih akan ditampilkan secara publik di Jatahin: tulis catatan yang memang ditujukan kepada pengguna. Draft, prerelease, tag non-SemVer, versi yang lebih baru dari build, dan rilis yang tidak berada pada riwayat commit build tidak ditampilkan. Format catatan yang didukung: judul Markdown, daftar berpoin/bernomor, dan paragraf. HTML selalu menjadi teks, bukan dijalankan; pemformatan inline Markdown dan tautan ditampilkan sebagai teks.

Judul dan isi catatan setiap versi harus memakai Bahasa Indonesia yang alami dan mudah dipahami pengguna umum. Jelaskan apa yang berubah dan manfaatnya; hindari nama library, istilah deployment/build, tag/commit, detail server, hasil tes, serta jargon teknis. Untuk perawatan di balik layar, tulis secara singkat tanpa mengarang fitur atau menjanjikan keamanan mutlak. Detail implementasi dan validasi tetap berada di dokumentasi pengembang. Aturan ini berlaku untuk seluruh catatan di `releases/` dan catatan yang dipublikasikan ke GitHub Releases.

Dengan metadata Git, tag harus menunjuk HEAD. Jika checkout berubah selama deployment atau metadata Git tidak tersedia, skrip memeriksa file aplikasi, aset publik, Prisma, scripts, package/lockfile, dan konfigurasi terhadap blob commit tag di GitHub. File tambahan hosting di luar source aplikasi tidak menggagalkan build apabila source tetap cocok. Karena itu menaruh tag terbaru pada source arsip lama tetap ditolak. File hasil build, `.env`, test, dan dokumentasi tidak digunakan untuk verifikasi source. Perubahan source selama packaging harus disertai commit/tag yang sesuai; pesan error menyebut nama file yang berubah, ditambahkan, atau dihapus tanpa menampilkan isinya. API GitHub diberi timeout dan tidak mengikuti redirect dengan token. Gagal autentikasi/API atau ketidakcocokan tag menggagalkan build rilis, sehingga metadata lama tidak diam-diam dipakai sebagai versi baru. Halaman deployment yang sudah berjalan tidak bergantung pada API GitHub saat dibuka pengguna.

Pengecualian terbatas untuk Hostinger: `next.config.ts` boleh berupa pembungkus yang mengimpor `baseConfig` dari `./<hash>.next.config`, menyalinnya ke `config`, lalu hanya menambahkan `output: "standalone"`. Nama hash harus terdiri dari 8–64 karakter heksadesimal kecil. File asli `<hash>.next.config.ts` harus berupa file biasa di folder proyek dan hash blob-nya harus cocok dengan `next.config.ts` pada commit tag GitHub; satu newline terakhir boleh ditambahkan atau dihapus. Whitespace lainnya dan seluruh isi konfigurasi tetap harus sama. Pemeriksaan tidak menjalankan kode konfigurasi. Opsi tambahan, path lain, symlink, konfigurasi asli yang hilang/berubah, dan pembungkus lain ditolak; seluruh source lainnya tetap diverifikasi. Pesan error menjelaskan penyebab penolakan tanpa menampilkan isi file. Contoh pembungkus dari deployment Hostinger disimpan sebagai fixture pengujian di `tests/fixtures/hostinger-next.config.txt`.

`npm test` mencakup kasus penerimaan dan penolakan pembungkus tersebut. Untuk menguji build produksi lengkap, jalankan `node tests/hostinger-build-check.mjs` setelah instalasi dependensi. Pengujian menyalin proyek dan dependensi ke folder sementara, memasang pembungkus fixture beserta salinan asli tanpa newline terakhir, memalsukan API GitHub hanya untuk repo pengujian, kemudian menjalankan `npm run build` dan server standalone untuk memeriksa header service worker pada port lokal 3158. Pengujian tidak memakai `.env` atau database produksi; folder sementara dibersihkan setelah selesai dan hasilnya disimpan di `artifacts/release-verification`.

Dependensi build `postcss-selector-parser` dipatok ke `7.1.6` lewat override untuk menutup GHSA-rj75-hqrm-r3gf. Tailwind 3 tetap digunakan. Tes keamanan memproses selector datar 400 KB dalam proses terpisah dengan timeout 10 detik dan memastikan hasil parsing tidak berubah. Jalankan `npm audit` serta `npm audit --omit=dev` untuk membedakan temuan seluruh dependensi dan dependensi produksi; audit tanpa temuan bukan jaminan keamanan menyeluruh.

### Menerbitkan rilis pertama v1.0.0

1. Setelah perubahan selesai ditinjau, commit semua file aplikasi dan pastikan checkout bersih. Jangan commit `.env` atau snapshot generated.
2. Untuk deployment pertama, nonaktifkan auto-deploy sementara bila build branch berjalan sebelum tag/catatan rilis selesai dibuat. Push commit ke GitHub, buat tag `v1.0.0` pada commit tersebut, lalu push tag. Jangan memberi tag pada commit lama yang belum mengandung fitur ini.
3. Buat **GitHub Release** memakai tag `v1.0.0`, judul `Jatahin v1.0.0 — Budget harian, ditemani Kiki`, dan isi dari `releases/v1.0.0.md`. Publikasikan sebagai rilis stabil. File Markdown tersebut adalah draf catatan, bukan catatan produksi yang dipaksakan sebelum tag ada.
4. Pasang `GITHUB_REPOSITORY`, token baca repo privat, `APP_RELEASE_TAG=v1.0.0`, dan bila digunakan `APP_RELEASE_COMMIT` di environment build Hostinger. Deployment harus memakai commit yang ditunjuk tag. Gunakan `npm run build:deploy` bila migrasi perlu dijalankan.
5. Jalankan/redeploy setelah tag dan Release tersedia. Periksa `/changelog`, tautan versi Profil, footer publik, dan `/sitemap.xml`.

Contoh perintah setelah kode sudah dicommit dan ditinjau:

```sh
git tag -a v1.0.0 -m 'Jatahin v1.0.0'
git push origin v1.0.0
git rev-parse 'v1.0.0^{commit}'
```

Untuk pembaruan berikutnya, pilih `v1.0.1` bagi perbaikan atau `v1.1.0` bagi fitur baru, publish catatannya, ubah `APP_RELEASE_TAG` (dan SHA jika diisi), lalu deploy commit tersebut. Jangan memindahkan tag rilis yang sudah dipakai. Membuat tag/Release atau mengedit catatannya tidak mengubah deployment yang sedang berjalan; build ulang diperlukan agar snapshot diperbarui. Tag tanpa catatan Release tetap menampilkan nomor yang benar dengan pesan bahwa catatan belum tersedia; tanggal rilis tidak direka-reka. Build lokal yang belum bertag menampilkan **Versi pengembangan**. Build untuk `SITE_URL` publik memerlukan rilis yang valid.

## Alur awal dan istilah pengguna

UI memakai Periode jatah, **Jatah untuk periode ini**, Pengeluaran rutin, dan **Sisa anggaran rutin**. Pengguna langsung menuju Beranda setelah login tanpa pengaturan tanggal gajian. Nama model database dan route lama dipertahankan; perubahan ini tidak membutuhkan migrasi. Tanggal akhir tetap eksklusif, sesuai periode yang sudah tersimpan. Form menjelaskan bahwa jatah berlaku sampai sehari sebelum tanggal tersebut; tanggal mulai/akhir dan jatah awal tidak dapat diubah setelah disimpan.

Anggaran pengeluaran rutin berlaku sekali per hari yang dipilih. Nomor urutan dihapus dari form. Pengguna menggeser pegangan daftar atau menggunakan tombol naik/turun; server menyimpan urutan untuk target yang dibuat berikutnya. Pengeluaran baru masuk ke posisi terakhir, sedangkan edit nama atau nominal mempertahankan posisi.

Homepage menampilkan tiga capture layar aplikasi dengan ukuran dan bingkai yang seragam melalui tab yang bisa dioperasikan dengan keyboard. Gambar di `public/images/previews` adalah contoh dari fixture akun pengujian, tanpa data pengguna asli; gambar diberi label Contoh tampilan aplikasi. Tidak ada fixture anggaran yang dimasukkan ke komponen produksi. Untuk memperbarui capture, jalankan browser check pada database `jatahku_test` dengan `BROWSER_CAPTURE_PREVIEWS=1`, tinjau hasil di `artifacts/ux-preview`, lalu salin enam PNG untuk tema terang dan gelap. Browser check juga memeriksa alur akun tanpa tanggal gajian, pengurutan mouse/sentuh/keyboard, pemulihan koneksi gagal, dan snapshot periode. Input rupiah dan tombol simpan menunggu hydration selesai; pengujian menunda JavaScript untuk memastikan angka yang terlihat sama dengan nilai yang dikirim.


Formulir menonaktifkan tombol simpan/kirim sampai isian wajib lengkap dan valid. Validasi klien memakai schema Zod yang sama dengan server untuk periode jatah, pengeluaran rutin, nominal aktual, pengeluaran tambahan, dan feedback. Nilai Rp0 dibedakan dari kolom kosong; minimal satu hari wajib dipilih pada pengeluaran rutin. Catatan opsional tidak menghalangi penyimpanan. Validitas diperiksa ulang setelah perubahan input, hydration, reset, dan pergantian data edit. Form tindakan tanpa isian pengguna (centang, terapkan, arsip, hapus) tetap berfungsi; validasi server dan pemeriksaan kepemilikan data tetap wajib.

## Laporan di Riwayat

`/riwayat` menampilkan laporan semua periode atau satu/beberapa periode yang dipilih, hingga 100 pilihan sekaligus. Filter tersimpan dalam URL melalui parameter `view` dan `period` berulang, divalidasi dengan Zod, dan hanya mengakses periode milik akun yang sedang masuk. Periode yang tidak tersedia atau dimiliki akun lain menghasilkan pesan pilihan tidak tersedia tanpa menampilkan laporan sebagian.

Uang masuk adalah jumlah saldo awal periode yang dipilih, bukan data rekening bank atau catatan pemasukan tambahan. Uang keluar menjumlahkan `actualAmount` target yang sudah dibayar dan pengeluaran tambahan; target belum dibayar tidak dihitung. Selisih adalah uang masuk dikurangi uang keluar dan boleh negatif. Nilai saldo yang dihitung tidak ditambahkan lagi sebagai pemasukan periode lain. Agregasi dilakukan di MySQL dalam transaksi Repeatable Read, tanpa memuat seluruh target harian ke browser. Grafik menggunakan skala nominal yang sama untuk seluruh periode terpilih, dengan angka dan label teks, serta mengikuti pengaturan pengurangan gerakan perangkat. Tidak ada perubahan schema database atau dependensi baru.

Unit test mencakup perhitungan, nilai nol, defisit, duplikasi, overflow, tanggal, dan validasi filter. `npm run test:integration` pada `jatahku_test` memeriksa nominal aktual, pembayaran Rp0, target belum dibayar, gabungan periode, dan isolasi akun. Untuk pemeriksaan browser, jalankan `node tests/history-browser.mjs` dengan `DATABASE_URL` ke `jatahku_test`, serta `PLAYWRIGHT_MODULE_PATH` dan `BROWSER_EXECUTABLE_PATH` bila diperlukan. Runner menjalankan `npm run build` dalam folder sementara tanpa `.env` proyek, memeriksa filter, keyboard, tampilan terang/gelap dan lebar 320–1440 px, tautan Homepage, serta tombol keluar merah. Hasil dan screenshot disimpan di `artifacts/history-report`; data fixture dan server uji dibersihkan setelah selesai.

## Traktir kopi

Halaman publik `/traktir-kopi` menyediakan dukungan sukarela melalui QRIS yang diberikan pemilik aplikasi. Tautan tersedia pada header aplikasi, ajakan di Profil, dan footer publik. Gambar asli disimpan utuh di `public/images/support/qris-jatahin.jpeg`, ditampilkan tanpa optimasi gambar, serta bisa diunduh atau dibuka dalam ukuran asli. Jangan menggambar ulang, memotong, mengompresi, atau memberi dekorasi di atas kode QR. Jika mengganti penerima, ganti aset asli dan nama penerima di `support-qris.tsx`, lalu periksa ulang keterbacaan dan kecocokan nama di aplikasi pembayaran.

Route `/traktir-kopi` berada di luar grup layout publik agar satu URL dapat menyesuaikan sesi: pengguna yang sudah masuk tetap menggunakan AppShell beserta navigasi bawah, sedangkan pengunjung tanpa sesi mendapatkan tampilan publik. Membuka halaman ini tidak memanggil logout. Panduan awal tidak dibuka dari halaman dukungan dan status panduan tidak diubah. Header publik serta halaman Masuk juga menyediakan ikon kopi; navigasi pada halaman dukungan tetap mengikuti sesi pengguna.

QRIS tidak memuat nominal tetap; pengguna mengisi nominal langsung di aplikasi pembayaran. Nama merchant yang terbaca dari QRIS adalah `PEMUDA FREELANCE, Digital`. Pembayaran dan bukti transaksi ditangani aplikasi pembayaran; Jatahin tidak membuat status pembayaran berhasil, memotong saldo periode, atau mencatat transaksi dukungan secara otomatis. Tidak ada integrasi gateway pembayaran, environment tambahan, migrasi database, atau dependensi baru. Petunjuk galeri menyertakan tautan panduan resmi GoPay. Animasi tombol menghormati pengaturan pengurangan gerakan perangkat.

Pemeriksaan dukungan turut dijalankan oleh `node tests/history-browser.mjs`: akses tanpa login, header/Profil/footer, keyboard, tampilan 320–1440 px, tema terang/gelap, nama penerima, gambar tanpa optimasi, tautan ukuran asli, dan unduhan yang identik dengan QRIS yang disetujui. Hasil tersimpan di `artifacts/support`. Hash aset QRIS diuji terhadap gambar asli yang diberikan; bila pemilik sengaja mengganti QRIS, perbarui hash yang disetujui di `tests/support-browser.mjs` setelah memeriksa penerimanya.


## Periode jatah tanpa pengaturan tanggal gajian

Tanggal mulai lampau tetap disimpan; target periode baru dibuat sejak `startsOn` sampai sebelum `endsOn`, sesuai hari aktif. Contoh: tanggal mulai 1 Oktober dengan hari ini 8 Oktober tetap membuat target mulai 1 Oktober. Penerapan rutinitas belakangan ke periode berjalan yang belum memiliki target memakai rentang yang sama. Target tanggal lampau belum dicentang dan nominal aktual kosong; tidak ada pembayaran yang dibuat otomatis. Target belum dicentang tidak mengurangi saldo, tetapi tetap masuk sisa anggaran rutin untuk perhitungan jatah aman. Hari tersisa dihitung mulai hari ini, bukan dari awal periode yang sudah lewat. Catat pembayaran yang benar-benar terjadi melalui checklist di Riwayat; jangan mencatat pembayaran yang sama sekali lagi sebagai pengeluaran tambahan.

Periode yang seluruhnya sudah lewat juga memperoleh target jika pengeluaran rutin tersedia saat dibuat, dan pembayaran dapat dicatat lewat Riwayat. Tanpa pengeluaran rutin, periode tersebut tetap dapat disimpan untuk pencatatan tambahan; penerapan pengeluaran rutin belakangan tetap hanya untuk periode yang sedang berjalan. Target, snapshot, pembayaran, tambahan, dan preferensi legacy yang sudah tersimpan tidak diisi ulang atau dimodifikasi otomatis. Retry pembuatan dan penolakan penerapan ulang mempertahankan data tersebut. Tidak ada migrasi database.

Tombol periode baru pada Beranda dan Riwayat nonaktif selama `startsOn <= hari ini < endsOn`, dengan keterangan tanggal mulai berikutnya. `/cycle/baru` juga menampilkan pembatasan saat dibuka langsung. Server memeriksa periode aktif di dalam transaksi Serializable dengan kunci akun, setelah pemeriksaan idempotensi, sehingga form lama atau dua tab tidak bisa membuat periode kedua. Pemeriksaan benturan rentang tanggal tetap berlaku. Setelah batas akhir tercapai, periode baru dapat dibuat tanpa mengubah riwayat sebelumnya.

Form memakai status penyimpanan lokal dan menolak submit ulang selama permintaan berlangsung. Hasil revalidasi Server Action memperbarui halaman tanpa `router.refresh()` tambahan yang bisa menimpa isian dengan respons lama. Pengubah nominal checklist baru tersedia setelah pembayaran terlihat pada halaman. Setelah pengeluaran rutin berhasil diterapkan, Beranda dimuat ulang untuk mengambil target yang sudah tersimpan. Isian hanya direset setelah penyimpanan berhasil; kesalahan server atau koneksi mempertahankan isian.

Tombol mata di Beranda menyembunyikan seluruh tampilan nominal melalui konteks yang hanya berlaku di Beranda, termasuk rencana setup, ringkasan, saldo, jatah aman, dan nominal checklist. Preferensi `jatahin-hide-amounts` di localStorage hanya memuat `hidden`/`visible`, tanpa angka anggaran. Tampilan server sebelum hydration memakai sensor untuk menghindari kilatan nominal. Browser yang menolak localStorage tetap bisa memakai tombol untuk sesi halaman tersebut. Form nominal aktual tidak ditampilkan saat sensor aktif dan meminta pengguna menampilkan angka dahulu; checklist tetap bisa dipakai. Ini pengaturan tampilan, bukan penghapusan data.

`tests/generate-cycle-targets.test.ts` memeriksa kasus 1 Oktober/hari ini 8 Oktober, hari aktif, batas tanggal, target periode yang sudah selesai, dan dampaknya pada saldo serta jatah aman. `tests/generate-remaining-targets.test.ts` memeriksa penerapan sejak tanggal mulai, termasuk hari aktif yang hanya jatuh pada tanggal lampau. `tests/integration/cycle-flow.test.ts` memeriksa akun tanpa tanggal gajian, pembayaran lampau, penerapan rutinitas, idempotensi, pembatasan periode aktif, serta data legacy yang tetap utuh tanpa pengisian ulang. `node tests/history-browser.mjs` juga menjalankan `tests/budget-flow-browser.mjs`, dengan build produksi terpisah dan database `jatahku_test`; hasilnya berada di `artifacts/budget-flow`. Pengujian mencakup checklist lampau melalui Riwayat, target masa depan nonaktif, form lama di tab kedua, halaman langsung, sensor, reload/navigasi, keyboard, sebelum hydration, light/dark, dan lebar 320–1440 px.
