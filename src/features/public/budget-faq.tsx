const questions = [
  {
    question: "Apa bedanya tanggal gajian dan tanggal periode jatah?",
    answer: "Tanggal gajian di Profil adalah preferensi untuk perkiraan periode baru. Tanggal mulai dan gajian berikutnya pada form periode jatah menentukan periode yang benar-benar disimpan. Mengubah preferensi gajian tidak mengubah periode jatah yang sudah ada.",
  },
  {
    question: "Bagaimana jika pengeluaran rutin baru dibuat setelah periode jatah?",
    answer: "Selama periode jatah belum memiliki daftar harian, pengeluaran rutin bisa diterapkan mulai hari ini. Jika daftar sudah dibuat, perubahan nama, biaya, hari, dan urutan dipakai pada periode berikutnya. Daftar dan pembayaran sebelumnya tetap tersimpan sesuai rencana awal.",
  },
  {
    question: "Kenapa tidak ada pengeluaran rutin hari ini?",
    answer: "Periksa pilihan hari pada pengeluaran rutin. Hari tanpa jadwal memang bisa kosong. Jika periode jatah belum memiliki daftar harian, tambahkan pengeluaran rutin lalu terapkan melalui Beranda.",
  },
  {
    question: "Anggaran pengeluaran rutin itu untuk satu hari?",
    answer: "Ya. Anggaran berlaku untuk satu hari yang dipilih, bukan total satu periode. Sarapan Rp15.000 pada Senin–Jumat berarti anggaran Rp15.000 setiap Senin, Selasa, Rabu, Kamis, dan Jumat dalam periode tersebut.",
  },
  {
    question: "Bagaimana cara mengatur urutan pengeluaran?",
    answer: "Di daftar Pengeluaran rutin, geser pegangan item atau tekan tombol naik dan turun. Urutan otomatis tersimpan untuk daftar harian yang dibuat berikutnya. Daftar yang sudah ada tetap memakai urutan sebelumnya.",
  },
  {
    question: "Apa arti jatah aman yang negatif?",
    answer: "Dana yang tersisa tidak cukup untuk seluruh target yang belum dibayar, termasuk target tertunggak. Periksa nominal aktual dan pengeluaran tambahan, lalu sesuaikan pengeluaran berikutnya. Hari ini termasuk dalam hari tersisa; setelah periode jatah selesai, jatah harian tidak dihitung lagi.",
  },
  {
    question: "Apakah Jatahin mengambil data dari rekening bank?",
    answer: "Tidak. Jatahin menggunakan nominal yang kamu input sendiri. Mengisi saldo awal tidak melakukan top-up atau transfer uang. Saldo Jatahin dapat berbeda dari saldo rekening jika catatanmu belum lengkap.",
  },
  {
    question: "Apakah logout atau periode jatah selesai menghapus data?",
    answer: "Tidak. Catatan tetap tersimpan agar bisa dilihat di Riwayat saat kamu masuk kembali. Cara meminta akses, koreksi, atau penghapusan data dijelaskan dalam Kebijakan Privasi.",
  },
];

export function BudgetFaq() {
  return (
    <section aria-labelledby="pertanyaan-umum" className="mt-10">
      <h2 id="pertanyaan-umum" className="text-2xl font-semibold tracking-tight">Pertanyaan yang sering muncul</h2>
      <div className="mt-5 divide-y divide-line/15 border-y border-line/15">
        {questions.map((item) => (
          <details key={item.question} className="py-4">
            <summary className="cursor-pointer text-sm font-semibold leading-6">{item.question}</summary>
            <p className="mt-3 text-sm leading-7 text-muted">{item.answer}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
