import { contactEmail } from "./contact";
import { link, list, p, type PublicDocument } from "./document";

export const privacyDocument: PublicDocument = {
  path: "/kebijakan-privasi",
  eyebrow: "Transparansi tentang catatanmu",
  title: "Kebijakan Privasi Jatahin",
  updated: "1 Januari 2027",
  intro: [
    "Jatahin adalah aplikasi pencatatan budget harian yang dikelola oleh Pengelola Jatahin. Halaman ini menjelaskan data yang digunakan untuk menyediakan layanan dan pilihan yang tersedia untukmu.",
  ],
  sections: [
    {
      title: "1. Data yang kami gunakan",
      blocks: [
        list(
          "**Data akun:** identitas akun Google, email terverifikasi, nama, dan foto profil yang diberikan Google saat login. Jatahin tidak menerima password Google dan tidak menyimpan access token Google di database aplikasi.",
          "**Catatan anggaran:** jatah awal dan tanggal periode jatah, nama pengeluaran rutin, pilihan hari atau tanggal, nominal rencana dan aktual, status pembayaran, tanggal, nominal, dan catatan pengeluaran tambahan, serta nama, harga, dana awal, tanggal target, dan setoran atau penarikan tabungan yang kamu input.",
          "**Preferensi dan data teknis:** status panduan dan tur Kiki yang sudah dilihat, waktu pembuatan atau pembaruan catatan, waktu terakhir kamu memakai Jatahin, pilihan menerima email, cookie sesi login, serta preferensi tampilan, penyembunyian nominal, dan pengumuman yang sudah ditutup yang disimpan di browser. Preferensi tanggal penerimaan uang yang pernah kamu isi pada versi sebelumnya tetap tersimpan, tetapi tidak lagi dipakai dalam alur periode baru. Infrastruktur hosting juga dapat mencatat akses dan kesalahan untuk operasional.",
          "**Masukan yang kamu kirim:** kategori, isi pesan, waktu pengiriman, nama, dan email akun. Jangan masukkan password, PIN, nomor kartu, atau informasi sensitif yang tidak diperlukan.",
        ),
      ],
    },
    {
      title: "2. Tujuan penggunaan",
      blocks: [
        p("Data akun digunakan untuk mengenali pengguna dan menghubungkan catatan dengan akun yang tepat. Data anggaran digunakan untuk membentuk target, menghitung saldo serta jatah aman, dan menampilkan riwayat. Preferensi membantu menjaga pengalaman penggunaan. Masukan digunakan untuk menindaklanjuti pertanyaan, masalah, dan saran pengembangan."),
        p("Jatahin mencatat nominal secara manual. Aplikasi tidak terhubung ke rekening bank dan tidak memindahkan uang."),
      ],
    },
    {
      title: "3. Layanan pihak ketiga",
      blocks: [
        p("Login menggunakan Google. Ketika kamu mengirim masukan melalui Pengaturan, pesan, kategori, waktu, nama, dan email disimpan di Google Spreadsheet milik pengelola. Catatan anggaran tidak disertakan dalam pengiriman masukan tersebut."),
        p("Penyedia hosting dan database memproses data untuk menjalankan aplikasi. Pengelola dan pihak yang memiliki akses operasional yang sah dapat memproses data untuk pemeliharaan atau penanganan permintaan. Penggunaan layanan Google juga tunduk pada kebijakan Google."),
        p("Jika kamu memakai Foto struk, gambar struk dikirim ke Google (Gemini API) hanya untuk membaca nama, total, dan tanggal transaksi. Jatahin tidak menyimpan foto tersebut. Input suara diubah menjadi teks oleh fitur pengenalan suara browser atau perangkatmu, dan hanya hasil yang kamu simpan yang masuk ke catatan."),
        link("Kebijakan Privasi Google", "https://policies.google.com/privacy?hl=id"),
      ],
    },
    {
      title: "4. Akses dan perlindungan",
      blocks: [
        p("Halaman anggaran membutuhkan login. Server memeriksa kepemilikan catatan sebelum membaca atau mengubahnya, dan memvalidasi isian yang dikirim. Catatan anggaran tidak ditampilkan di halaman publik."),
        p("Jika kamu membuat atau bergabung ke tabungan bersama, semua anggotanya dapat melihat nama akunmu, target, serta tanggal, nominal, dan catatan setoranmu di tabungan itu. Pemegang tautan undangan yang masih berlaku dapat melihat nama pemilik dan nama tabungan. Email, saldo, dan catatanmu yang lain tidak dibagikan. Setelah kamu keluar, setoran yang sudah tercatat tetap terlihat oleh anggota yang tersisa."),
        p("Perlindungan juga bergantung pada konfigurasi infrastruktur dan keamanan akun Google milikmu. Tidak ada sistem yang dapat menjamin keamanan mutlak. Gunakan perangkat yang kamu percaya dan keluar dari akun setelah menggunakan perangkat bersama."),
      ],
    },
    {
      title: "5. Penyimpanan data",
      blocks: [
        p("Data akun dan anggaran disimpan untuk menyediakan akses dan riwayat penggunaan. Berakhirnya periode jatah atau keluar dari akun tidak menghapus catatan. Saat ini belum tersedia penghapusan akun mandiri atau penghapusan catatan otomatis berdasarkan usia data."),
        p("Masukan disimpan terpisah di Google Spreadsheet. Jika kamu meminta penghapusan data, sebutkan apakah permintaan juga mencakup masukan yang pernah dikirim agar pengelola dapat meninjau kedua penyimpanan tersebut."),
      ],
    },
    {
      title: "6. Pilihan dan permintaan terkait data",
      blocks: [
        p(`Kamu bisa mengoreksi preferensi, pembayaran, dan pengeluaran tambahan melalui aplikasi. Jatah awal dan tanggal periode jatah yang telah disimpan tidak dapat diedit melalui form. Untuk meminta akses, koreksi lain, atau penghapusan data, hubungi Pengelola Jatahin melalui formulir Kirim masukan di Pengaturan dan pilih Masukan lainnya, atau kirim email ke [${contactEmail}](mailto:${contactEmail}).`),
        p("Jelaskan jenis permintaan tanpa menyertakan kredensial. Pengelola perlu memverifikasi kepemilikan akun sebelum menindaklanjuti permintaan. Preferensi tampilan dapat dihapus dengan membersihkan penyimpanan browser; tindakan ini tidak menghapus catatan di server."),
        link("Buka formulir masukan di Pengaturan", "/profil/masukan", true),
      ],
    },
    {
      title: "Pengingat harian dan notifikasi",
      blocks: [
        p("Pengingat default nonaktif. Jika kamu mengaktifkannya dan memberikan izin browser, Jatahin menyimpan preferensi akun, alamat langganan push, kunci enkripsi perangkat, dan identitas perangkat melalui cookie. Informasi tersebut digunakan untuk mengirim pengingat pukul 12.00 WIB dan sesekali kabar dari Jatahin, seperti fitur baru atau gangguan layanan, melalui layanan push penyedia browser, seperti Google, Mozilla, Apple, atau Microsoft."),
        p("Pesan tidak memuat saldo atau rincian pengeluaran. Mematikan pengingat menghapus langganan yang tersimpan untuk akunmu; logout atau melepas perangkat menghapus langganan perangkat tersebut. Pesan yang sudah dikirim ke layanan push mungkin masih muncul. Riwayat teknis pengingat yang lebih lama dari tujuh hari dibersihkan ketika job pengingat berjalan, sedangkan riwayat kabar yang lebih lama dari 30 hari dibersihkan saat kabar berikutnya dikirim. Data langganan kedaluwarsa juga dibersihkan oleh job tersebut."),
      ],
    },
    {
      title: "Email dari Jatahin",
      blocks: [
        p("Sesekali Jatahin mengirim email ke alamat akunmu, misalnya pengingat untuk kembali mencatat, ucapan hari besar, atau kabar fitur baru. Waktu terakhir kamu memakai Jatahin digunakan untuk menentukan siapa yang perlu diingatkan. Email dikirim melalui penyedia email Jatahin dan tidak memuat saldo atau rincian pengeluaran."),
        p("Kamu bisa berhenti kapan saja lewat tautan di bagian bawah setiap email atau lewat Pengingat Kiki di Pengaturan. Riwayat pengiriman yang lebih lama dari 90 hari dibersihkan saat email berikutnya dikirim."),
      ],
    },
    {
      title: "Akun yang dinonaktifkan",
      blocks: [
        p("Pengelola dapat menonaktifkan akun, misalnya karena pelanggaran [Syarat dan Ketentuan](/syarat-ketentuan) atau atas permintaanmu. Waktu dan alasannya disimpan dan ditampilkan kepadamu saat masuk. Catatanmu tidak dihapus, dan kamu dapat meminta peninjauan atau penghapusan data melalui email."),
      ],
    },
    {
      title: "7. Pembaruan kebijakan",
      blocks: [
        p("Kebijakan ini dapat diperbarui ketika layanan atau cara pemrosesan data berubah. Tanggal pembaruan tercantum di bagian atas halaman. Periksa kembali halaman ini untuk mengetahui penjelasan terbaru."),
      ],
    },
  ],
};
