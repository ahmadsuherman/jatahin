import { contactEmail } from "./contact";
import { list, p, type PublicDocument } from "./document";

export const termsDocument: PublicDocument = {
  path: "/syarat-ketentuan",
  eyebrow: "Aturan main bersama",
  title: "Syarat dan Ketentuan Jatahin",
  updated: "1 Januari 2027",
  intro: [
    "Syarat dan Ketentuan ini berlaku saat kamu memakai Jatahin, aplikasi pencatatan jatah harian yang dikelola oleh Pengelola Jatahin. Dengan masuk dan memakai Jatahin, kamu menyetujui ketentuan ini.",
  ],
  sections: [
    {
      title: "1. Tentang layanan",
      blocks: [
        p("Jatahin membantu kamu merencanakan dan mencatat pengeluaran, pengeluaran rutin, dan tabungan secara manual. Jatahin bukan bank, dompet digital, atau penyedia jasa keuangan. Aplikasi tidak terhubung ke rekening bank, tidak menyimpan uang, dan tidak memindahkan uang."),
        p("Perhitungan seperti saldo tersisa dan jatah aman per hari adalah alat bantu berdasarkan catatan yang kamu isi, bukan nasihat keuangan."),
      ],
    },
    {
      title: "2. Akun",
      blocks: [
        list(
          "Kamu masuk dengan akun Google. Jaga keamanan akun Google dan perangkatmu, dan keluar dari akun setelah memakai perangkat bersama.",
          "Kamu bertanggung jawab atas aktivitas dan catatan yang dibuat melalui akunmu, termasuk melalui token Akses API yang kamu buat.",
          "Jangan memakai akun orang lain atau membagikan token Akses API kepada pihak yang tidak kamu percaya.",
        ),
      ],
    },
    {
      title: "3. Penggunaan yang wajar",
      blocks: [
        p("Saat memakai Jatahin, kamu setuju untuk tidak:"),
        list(
          "mencoba mengakses akun, catatan, atau sistem yang bukan milikmu;",
          "mengganggu, membebani secara berlebihan, atau mencoba melumpuhkan layanan, termasuk melalui otomatisasi atau Akses API;",
          "memasukkan konten yang melanggar hukum atau hak orang lain ke catatan atau formulir masukan;",
          "menyalin, menjual, atau mendistribusikan ulang layanan Jatahin tanpa izin.",
        ),
        p("Pengelola dapat membatasi atau menangguhkan akses jika ada penggunaan yang melanggar ketentuan ini atau membahayakan keamanan layanan. Alasannya ditampilkan saat kamu masuk, dan kamu dapat meminta peninjauan melalui [halaman Kontak](/kontak)."),
      ],
    },
    {
      title: "4. Catatan dan datamu",
      blocks: [
        p("Catatan anggaran yang kamu isi tetap milikmu. Pengelola memproses data hanya untuk menyediakan layanan, sesuai [Kebijakan Privasi](/kebijakan-privasi)."),
        p("Ketepatan perhitungan bergantung pada kelengkapan dan ketepatan catatanmu. Periksa kembali nominal dan tanggal sebelum menyimpan, terutama jatah awal dan tanggal periode yang tidak bisa diubah setelah disimpan."),
      ],
    },
    {
      title: "5. Layanan pihak ketiga",
      blocks: [
        p("Beberapa fitur memakai layanan pihak ketiga, seperti login Google, Google (Gemini API) untuk Foto struk, dan layanan push dari penyedia browser untuk pengingat. Penggunaan layanan tersebut juga tunduk pada ketentuan dan kebijakan penyedianya."),
      ],
    },
    {
      title: "6. Dukungan sukarela",
      blocks: [
        p("Jatahin dapat dipakai tanpa biaya. Traktir kopi melalui QRIS bersifat sukarela dengan nominal pilihanmu, bukan pembayaran langganan, dan tidak membuka fitur tambahan. Jika ada kendala saat memberi dukungan, hubungi kami melalui [halaman Kontak](/kontak)."),
      ],
    },
    {
      title: "7. Ketersediaan dan perubahan layanan",
      blocks: [
        p("Jatahin disediakan sebagaimana adanya. Pengelola berusaha menjaga layanan tetap berjalan dan aman, tetapi tidak menjamin layanan selalu tersedia, bebas gangguan, atau bebas kesalahan. Layanan dapat dihentikan sementara untuk pemeliharaan, dan fitur dapat ditambah, diubah, atau dihentikan."),
      ],
    },
    {
      title: "8. Batasan tanggung jawab",
      blocks: [
        p("Keputusan keuangan tetap menjadi tanggung jawabmu. Sejauh diizinkan oleh hukum yang berlaku, Pengelola Jatahin tidak bertanggung jawab atas kerugian yang timbul dari keputusan berdasarkan catatan atau perhitungan di Jatahin, atau dari gangguan layanan di luar kendali pengelola."),
      ],
    },
    {
      title: "9. Hukum yang berlaku",
      blocks: [
        p("Ketentuan ini diatur oleh hukum Republik Indonesia."),
      ],
    },
    {
      title: "10. Perubahan ketentuan",
      blocks: [
        p("Ketentuan ini dapat diperbarui ketika layanan berubah. Tanggal pembaruan tercantum di bagian atas halaman. Dengan tetap memakai Jatahin setelah pembaruan, kamu menyetujui ketentuan yang baru."),
      ],
    },
    {
      title: "11. Kontak",
      blocks: [
        p(`Pertanyaan tentang ketentuan ini dapat dikirim ke [${contactEmail}](mailto:${contactEmail}).`),
      ],
    },
  ],
};
