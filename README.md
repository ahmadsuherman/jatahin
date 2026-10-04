# Jatahin

Web app budgeting harian berbahasa Indonesia. Fase 1 menyediakan login Google, pengaturan tanggal gajian, template rutinitas, cycle dengan deposit, checklist pembayaran, nominal aktual, pengeluaran tambahan, dan riwayat. Font Inter di-host otomatis oleh Next.js.

## Menjalankan aplikasi

Gunakan Node.js 22 dan MySQL 8.0.16 atau lebih baru. Constraint CHECK membutuhkan versi tersebut.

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

Urutan pemakaian: atur tanggal gajian di Profil, buat cycle dari Beranda, lalu tambahkan rutinitas dan pilih **Terapkan ke cycle ini** jika cycle belum memiliki target. Template yang sudah tersedia saat cycle dibuat langsung menjadi target harian. Centang pembayaran di Hari Ini dan sesuaikan aktual jika perlu. Pengeluaran tambahan dicatat melalui Tambah. Riwayat juga memungkinkan koreksi pembayaran dan tambahan pada cycle sebelumnya.

## Keputusan data

- Nominal tersimpan sebagai integer rupiah, maksimum Rp2.147.483.647 per nilai. Saldo negatif diperbolehkan sebagai hasil perhitungan.
- Tanggal cycle memakai MySQL DATE, dengan akhir eksklusif. Cycle berlangsung 1–62 hari dan tidak boleh bertumpuk untuk user yang sama.
- Tanggal budgeting mengikuti Asia/Jakarta. Timestamp audit memakai UTC. Operasi kalender tidak bergantung pada zona waktu mesin server.
- Payday 29–31 mengikuti akhir bulan jika tanggal tidak tersedia. User mengonfirmasi tanggal gajian berikutnya saat membuat cycle.
- Deposit adalah saldo awal yang diinput. Tidak ada pemindahan sisa saldo otomatis.
- Sebelum cycle dibuat, pengguna wajib mencentang persetujuan bahwa deposit dan tanggal periode tidak dapat diubah setelah disimpan; pembayaran dan nominal aktual tetap dapat dikoreksi. Tombol **Saya setuju, mulai cycle** aktif setelah dicentang. Perubahan deposit atau tanggal mereset persetujuan. Server memvalidasi persetujuan eksplisit dengan Zod, termasuk jika kontrol browser dilewati. Persetujuan ini tidak menambahkan data atau kolom database.
- Template menyimpan mask hari aktif Senin–Minggu. Target menyimpan snapshot nama, nominal, dan urutan. Edit/arsip template berlaku mulai cycle berikutnya.
- Cycle berjalan yang belum memiliki target dapat diisi dari seluruh template aktif melalui **Terapkan ke cycle ini**. Target dimulai pada hari penerapan sampai sebelum akhir cycle, mengikuti hari aktif; tanggal lampau tidak ditambahkan. Penerapan ditolak jika target sudah tersedia, tidak ada template aktif, atau tidak ada hari aktif pada sisa cycle. Transaksi dan constraint unik mencegah target duplikat; catatan pengeluaran tambahan tetap tersedia.
- Pembayaran memerlukan actualAmount dan paidAt secara bersamaan. Pembatalan mengosongkan keduanya. Nilai aktual Rp0 tetap dihitung sebagai pembayaran.
- Saldo = deposit − pembayaran rutin aktual − pengeluaran tambahan.
- Jatah aman = floor((saldo − semua target belum dibayar) / hari tersisa). Target hari sebelumnya yang belum dibayar tetap dicadangkan; hari ini termasuk. Cycle selesai menghasilkan null, bukan pembagian dengan nol. Nilai negatif tetap terlihat.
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

Unit test memakai node:test dan node:assert bawaan Node. Fixture hanya berada dalam test. Pengujian meliputi hari aktif, akhir eksklusif, tahun kabisat, tanggal gajian, snapshot, pergantian hari Jakarta, nominal aktual, pengeluaran tambahan, target tertunggak, defisit, dan safe integer.

Uji integrasi harus menggunakan database terpisah dengan nama **jatahku_test**. Test membuat fixture, menjalankan service transaksi sungguhan, lalu membersihkan fixture miliknya. Jangan arahkan pada database aplikasi.

```sh
DATABASE_URL='mysql://USER:PASSWORD@127.0.0.1:3307/jatahku_test' npm run db:migrate
DATABASE_URL='mysql://USER:PASSWORD@127.0.0.1:3307/jatahku_test' npm run test:integration
```

Test integrasi meliputi request concurrent, idempotensi, penolakan cycle bertumpuk, isolasi user, perubahan nominal, konflik versi, rollback transaksi, dan constraint MySQL.

Untuk build produksi, jalankan `npm run build` lalu `npm start`. Konfigurasi OAuth dan database tetap wajib untuk penggunaan sungguhan.

## Stack dan fase berikutnya

Next.js 15 App Router, React/React DOM 19.1.9 yang dikunci untuk kompatibilitas, TypeScript strict, MySQL 8, Prisma 6, Auth.js v5 (rilis beta upstream), Tailwind 3, Framer Motion, Zod, dan date-fns. Tailwind 3 dipakai agar design token eksplisit tersedia dalam tailwind.config.ts. Dependency transitif postcss dan deepmerge-ts diperbarui melalui overrides untuk menutup advisory tanpa mengganti stack. Integrasi feedback menambahkan library resmi `google-auth-library` untuk menandatangani autentikasi service account dan memperbarui token; penulisan Google Sheets memakai REST melalui fetch bawaan.

Design token mencakup warna semantik light/dark, font Inter, radius panel, dan shadow. Theme mengikuti preferensi sistem sampai user memilih sendiri. Layout mobile menggunakan safe-area dan mendukung keyboard. MotionConfig menghormati prefers-reduced-motion.

Fase 2: dashboard target vs aktual, progress dan insight anggaran. Fase 3: manifest, service worker, ikon install, offline fallback, transisi halaman, count-up saldo, dan polish animasi. Data pribadi dan respons autentikasi tidak akan dimasukkan ke cache offline publik.

Uji browser opsional tersedia melalui `npm run test:browser`, sesudah build. Runner memakai Playwright dari lingkungan pengujian, tanpa menambahkannya ke dependency aplikasi. Jika tidak tersedia sebagai module lokal, isi `PLAYWRIGHT_MODULE_PATH` dengan path entry module Playwright dan `BROWSER_EXECUTABLE_PATH` dengan executable Chrome/Chromium. `DATABASE_URL` wajib menunjuk `jatahku_test`; port pengujian default 3101 dapat diubah melalui `BROWSER_TEST_PORT`.

Runner membuat user fixture dan sesi JWT sementara khusus proses pengujian, menjalankan onboarding, template, cycle, pembayaran, perubahan aktual, tambahan berulang, edit, hapus, dan pembatalan pembayaran. Runner juga memeriksa metadata SEO, sitemap, gambar Open Graph, noindex halaman pribadi, tampilan mobile halaman publik, format input uang, posisi kursor, reset form, batas nominal, penyimpanan integer, dan urutan tanggal target harian. Screenshot disimpan di `artifacts/phase-1`; fixture database dibersihkan setelah pengujian. Pengujian ini tidak menghubungi Google OAuth. Alur OAuth sungguhan tetap membutuhkan kredensial Google milik aplikasi.

Status simpan form dikelola terpisah dari transisi router agar tombol selesai setelah respons Server Action diterima. Isian dipertahankan jika validasi gagal. Prefetch navigasi dinonaktifkan untuk halaman budgeting; data dimuat saat halaman dibuka.

## SEO dan input nominal

Halaman utama `/` selalu publik dan merespons HTTP 200, termasuk bagi pengguna yang sudah masuk. Dashboard dipindahkan ke `/beranda` dan tetap memerlukan autentikasi. Login serta pembuatan/penerapan cycle mengarah ke `/beranda`. Tautan lama `/tentang` memakai redirect permanen 308 ke `/`.

Halaman publik terdiri dari `/` (pengenalan Jatahin), `/cara-pakai` (panduan dan pertanyaan umum), dan `/kebijakan-privasi` (pemrosesan data). Masing-masing memiliki judul, deskripsi, canonical, Open Graph, dan Twitter yang sesuai. Halaman utama menyediakan structured data WebSite dengan nama Jatahin; tidak ada rating atau ulasan buatan. `/sitemap.xml` hanya memuat tiga URL canonical tersebut ketika `SITE_URL` diisi dengan origin publik. Origin lokal atau konfigurasi kosong memakai noindex; login dan seluruh halaman anggaran selalu noindex. Autentikasi melindungi catatan pribadi, bukan tag SEO saja.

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

## Panduan Kiki dan setup cycle

Beranda menampilkan arahan Kiki ketika cycle berjalan belum memiliki target, beserta tombol **Tambah rutinitas** atau ringkasan target dan tombol **Terapkan ke cycle ini**. Halaman template menyediakan aksi yang sama sehingga pengguna dapat menyusun beberapa rutinitas sebelum menerapkannya. Beranda tetap menyediakan **Kelola rutinitas** setelah setup. Hari tanpa jadwal tidak menampilkan arahan setup jika cycle sudah memiliki target pada tanggal lain.

Tutorial Kiki menjelaskan lima langkah: tanggal gajian, deposit dan cycle, rutinitas, pembayaran dan tambahan, lalu jatah aman. Tutorial otomatis muncul bagi akun yang belum pernah menyelesaikan/melewati panduan dan belum memiliki target pada cycle mana pun. Akun yang sudah memiliki target tidak mendapatkan tutorial otomatis; semuanya dapat membuka ulang **Panduan Kiki** di Profil.

Selesai dan Lewati menyimpan `users.onboardingSeenAt` di database, sehingga berlaku lintas perangkat. Membuka ulang panduan tidak mengganti waktu pertama tersebut. Saat penyimpanan gagal, tutorial menampilkan pesan dan memungkinkan percobaan ulang. Modal memakai dialog native dengan fokus terkunci di dalamnya, Escape untuk melewati, fokus kembali ke tombol pembuka, serta dukungan reduced motion, tema, dan safe-area. Tidak ada library tambahan.

Jalankan `npm run db:generate` dan `npm run db:migrate` sebelum menjalankan versi ini pada environment lain. Migrasi hanya menambah kolom timestamp nullable pada users; data cycle dan rutinitas tetap tersedia. Pengujian tambahan meliputi batas tanggal, hari aktif, penerapan concurrent, snapshot pembayaran, isolasi akun, validasi server, status panduan lintas sesi, tombol lanjut/kembali/lewati/selesai, kegagalan koneksi, dan tampilan mobile.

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
