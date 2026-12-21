import AppLink from "@/components/ui/app-link";
import { publicPageMetadata } from "@/lib/seo";

export const dynamic = "force-dynamic";
export const metadata = publicPageMetadata(
  "/kebijakan-privasi",
  "Kebijakan Privasi Jatahin — Penggunaan data akun dan anggaran",
  "Ketahui data yang digunakan Jatahin untuk login Google, catatan anggaran dan masukan, serta cara meminta akses, koreksi atau penghapusan data.",
);

export default function PrivacyPage() {
  return (
    <article className="space-y-8 text-sm leading-7 text-muted">
      <header>
        <p className="eyebrow">Transparansi tentang catatanmu</p>
        <h1 className="page-title mt-4 text-ink">Kebijakan Privasi Jatahin</h1>
        <p className="mt-3 text-xs">Terakhir diperbarui: 21 Desember 2026</p>
        <p className="mt-5">
          Jatahin adalah aplikasi pencatatan budget harian yang dikelola oleh
          Pengelola Jatahin. Halaman ini menjelaskan data yang digunakan untuk
          menyediakan layanan dan pilihan yang tersedia untukmu.
        </p>
      </header>
      <section>
        <h2 className="section-title text-ink">1. Data yang kami gunakan</h2>
        <ul className="mt-3 list-disc space-y-3 pl-5">
          <li>
            <strong className="text-ink">Data akun:</strong> identitas akun Google,
            email terverifikasi, nama, dan foto profil yang diberikan Google saat
            login. Jatahin tidak menerima password Google dan tidak menyimpan
            access token Google di database aplikasi.
          </li>
          <li>
            <strong className="text-ink">Catatan anggaran:</strong> jatah awal dan tanggal periode jatah, nama pengeluaran rutin, pilihan hari atau tanggal, nominal rencana
            dan aktual, status pembayaran, tanggal, nominal, dan catatan
            pengeluaran tambahan, serta nama, harga, dana awal, tanggal target, dan setoran atau penarikan tabungan yang kamu input.
          </li>
          <li>
            <strong className="text-ink">Preferensi dan data teknis:</strong> status
            panduan dan tur Kiki yang sudah dilihat, waktu pembuatan atau pembaruan catatan, cookie sesi
            login, serta preferensi tema dan penyembunyian nominal yang disimpan di browser. Preferensi tanggal penerimaan uang yang pernah kamu isi pada versi sebelumnya tetap tersimpan, tetapi tidak lagi dipakai dalam alur periode baru. Infrastruktur
            hosting juga dapat mencatat akses dan kesalahan untuk operasional.
          </li>
          <li>
            <strong className="text-ink">Masukan yang kamu kirim:</strong> kategori,
            isi pesan, waktu pengiriman, nama, dan email akun. Jangan masukkan
            password, PIN, nomor kartu, atau informasi sensitif yang tidak diperlukan.
          </li>
        </ul>
      </section>
      <section>
        <h2 className="section-title text-ink">2. Tujuan penggunaan</h2>
        <p className="mt-3">
          Data akun digunakan untuk mengenali pengguna dan menghubungkan catatan
          dengan akun yang tepat. Data anggaran digunakan untuk membentuk target,
          menghitung saldo serta jatah aman, dan menampilkan riwayat. Preferensi
          membantu menjaga pengalaman penggunaan. Masukan digunakan untuk
          menindaklanjuti pertanyaan, masalah, dan saran pengembangan.
        </p>
        <p className="mt-3">
          Jatahin mencatat nominal secara manual. Aplikasi tidak terhubung ke
          rekening bank dan tidak memindahkan uang.
        </p>
      </section>
      <section>
        <h2 className="section-title text-ink">3. Layanan pihak ketiga</h2>
        <p className="mt-3">
          Login menggunakan Google. Ketika kamu mengirim masukan melalui Pengaturan,
          pesan, kategori, waktu, nama, dan email disimpan di Google Spreadsheet
          milik pengelola. Catatan anggaran tidak disertakan dalam pengiriman
          masukan tersebut.
        </p>
        <p className="mt-3">
          Penyedia hosting dan database memproses data untuk menjalankan aplikasi.
          Pengelola dan pihak yang memiliki akses operasional yang sah dapat
          memproses data untuk pemeliharaan atau penanganan permintaan. Penggunaan
          layanan Google juga tunduk pada kebijakan Google.
        </p>
        <p className="mt-3">
          Jika kamu memakai Foto struk, gambar struk dikirim ke Google (Gemini API)
          hanya untuk membaca nama, total, dan tanggal transaksi. Jatahin tidak
          menyimpan foto tersebut. Input suara diubah menjadi teks oleh fitur
          pengenalan suara browser atau perangkatmu, dan hanya hasil yang kamu
          simpan yang masuk ke catatan.
        </p>
        <a href="https://policies.google.com/privacy?hl=id" className="mt-3 inline-block text-accent underline underline-offset-4">
          Kebijakan Privasi Google
        </a>
      </section>
      <section>
        <h2 className="section-title text-ink">4. Akses dan perlindungan</h2>
        <p className="mt-3">
          Halaman anggaran membutuhkan login. Server memeriksa kepemilikan
          catatan sebelum membaca atau mengubahnya, dan memvalidasi isian yang
          dikirim. Catatan anggaran tidak ditampilkan di halaman publik.
        </p>
        <p className="mt-3">
          Perlindungan juga bergantung pada konfigurasi infrastruktur dan keamanan
          akun Google milikmu. Tidak ada sistem yang dapat menjamin keamanan
          mutlak. Gunakan perangkat yang kamu percaya dan keluar dari akun setelah
          menggunakan perangkat bersama.
        </p>
      </section>
      <section>
        <h2 className="section-title text-ink">5. Penyimpanan data</h2>
        <p className="mt-3">
          Data akun dan anggaran disimpan untuk menyediakan akses dan riwayat
          penggunaan. Berakhirnya periode jatah atau keluar dari akun tidak menghapus
          catatan. Saat ini belum tersedia penghapusan akun mandiri atau
          penghapusan catatan otomatis berdasarkan usia data.
        </p>
        <p className="mt-3">
          Masukan disimpan terpisah di Google Spreadsheet. Jika kamu meminta
          penghapusan data, sebutkan apakah permintaan juga mencakup masukan yang
          pernah dikirim agar pengelola dapat meninjau kedua penyimpanan tersebut.
        </p>
      </section>
      <section>
        <h2 className="section-title text-ink">6. Pilihan dan permintaan terkait data</h2>
        <p className="mt-3">
          Kamu bisa mengoreksi preferensi, pembayaran, dan pengeluaran tambahan
          melalui aplikasi. Jatah awal dan tanggal periode jatah yang telah disimpan tidak
          dapat diedit melalui form. Untuk meminta akses, koreksi lain, atau
          penghapusan data, hubungi Pengelola Jatahin melalui formulir
          Kirim masukan di Pengaturan dan pilih Masukan lainnya.
        </p>
        <p className="mt-3">
          Jelaskan jenis permintaan tanpa menyertakan kredensial. Pengelola perlu
          memverifikasi kepemilikan akun sebelum menindaklanjuti permintaan.
          Preferensi tema dapat dihapus dengan membersihkan penyimpanan browser;
          tindakan ini tidak menghapus catatan di server.
        </p>
        <AppLink href="/profil/masukan" className="secondary mt-4">Buka formulir masukan di Pengaturan</AppLink>
      </section>
      <section>
        <h2 className="section-title text-ink">Pengingat harian dan notifikasi</h2>
        <p className="mt-3">
          Pengingat default nonaktif. Jika kamu mengaktifkannya dan memberikan
          izin browser, Jatahin menyimpan preferensi akun, alamat langganan push,
          kunci enkripsi perangkat, dan identitas perangkat melalui cookie.
          Informasi tersebut digunakan untuk mengirim pengingat pukul 12.00 WIB
          melalui layanan push penyedia browser, seperti Google, Mozilla, Apple,
          atau Microsoft.
        </p>
        <p className="mt-3">
          Pesan tidak memuat saldo atau rincian pengeluaran. Mematikan pengingat
          menghapus langganan yang tersimpan untuk akunmu; logout atau melepas
          perangkat menghapus langganan perangkat tersebut. Pesan yang sudah
          dikirim ke layanan push mungkin masih muncul. Riwayat teknis pengiriman
          yang lebih lama dari tujuh hari dibersihkan ketika job pengingat berjalan.
          Data langganan kedaluwarsa juga dibersihkan oleh job tersebut.
        </p>
      </section>
      <section>
        <h2 className="section-title text-ink">7. Pembaruan kebijakan</h2>
        <p className="mt-3">
          Kebijakan ini dapat diperbarui ketika layanan atau cara pemrosesan data
          berubah. Tanggal pembaruan tercantum di bagian atas halaman. Periksa
          kembali halaman ini untuk mengetahui penjelasan terbaru.
        </p>
      </section>
    </article>
  );
}
