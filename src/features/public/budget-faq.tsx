const questions = [
  {
    question: "Apa bedanya tanggal gajian dan tanggal cycle?",
    answer: "Tanggal gajian di Profil adalah preferensi untuk perkiraan periode baru. Tanggal mulai dan gajian berikutnya pada form cycle menentukan periode yang benar-benar disimpan. Mengubah preferensi gajian tidak mengubah cycle yang sudah ada.",
  },
  {
    question: "Bagaimana jika rutinitas baru dibuat setelah cycle?",
    answer: "Selama cycle berjalan belum punya target sama sekali, rutinitas bisa diterapkan mulai hari ini. Jika target sudah ada, perubahan template berlaku untuk cycle berikutnya; catatan dan rencana sebelumnya tetap memakai snapshot saat target dibuat.",
  },
  {
    question: "Kenapa tidak ada rutinitas hari ini?",
    answer: "Periksa hari aktif pada template. Hari tanpa jadwal memang bisa kosong. Jika cycle belum punya target sama sekali, Beranda akan mengajakmu menambah dan menerapkan rutinitas terlebih dahulu.",
  },
  {
    question: "Apa arti jatah aman yang negatif?",
    answer: "Dana yang tersisa tidak cukup untuk seluruh target yang belum dibayar, termasuk target tertunggak. Periksa nominal aktual dan pengeluaran tambahan, lalu sesuaikan pengeluaran berikutnya. Hari ini termasuk dalam hari tersisa; setelah cycle selesai, jatah harian tidak dihitung lagi.",
  },
  {
    question: "Apakah Jatahin mengambil data dari rekening bank?",
    answer: "Tidak. Jatahin menggunakan nominal yang kamu input sendiri. Deposit hanya catatan saldo awal, bukan top-up atau transfer uang. Saldo Jatahin dapat berbeda dari saldo rekening jika catatanmu belum lengkap.",
  },
  {
    question: "Apakah logout atau cycle selesai menghapus data?",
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
