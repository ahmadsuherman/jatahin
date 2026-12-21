const questions = [
  {
    question: "Apakah harus punya penghasilan bulanan untuk memakai Jatahin?",
    answer: "Tidak. Kamu bisa mengatur uang saku, penghasilan, atau uang yang sudah disisihkan. Tentukan jatah dan tanggal periode sesuai kebutuhanmu. Jatah berlaku sampai sehari sebelum tanggal akhir yang kamu pilih.",
  },
  {
    question: "Bolehkah tanggal mulai sebelum hari ini?",
    answer: "Boleh. Target dibuat sejak tanggal mulai periode, mengikuti pilihan hari pengeluaran, termasuk tanggal yang sudah lewat. Target tetap belum dicentang dan nominal aktual kosong sampai kamu mencatat pembayarannya melalui Riwayat. Target yang belum dicentang masuk sisa anggaran rutin, tetapi tidak mengurangi saldo. Catatan periode yang sudah tersimpan tidak diisi ulang otomatis.",
  },
  {
    question: "Kenapa belum bisa membuat periode jatah baru?",
    answer: "Kamu hanya bisa memiliki satu periode jatah berjalan. Setelah mencapai tanggal akhir, tombol untuk membuat periode baru akan tersedia kembali. Periode yang sudah selesai tetap tersimpan di Riwayat.",
  },
  {
    question: "Bagaimana jika pengeluaran rutin baru dibuat setelah periode jatah?",
    answer: "Selama periode jatah berjalan belum memiliki daftar harian, pengeluaran rutin bisa diterapkan sejak tanggal mulai periode, termasuk tanggal lampau. Target tetap belum dicentang sampai pembayarannya kamu catat. Jika daftar sudah dibuat, centang Tambahkan juga ke periode jatah ini saat menyimpan. Target dibuat mulai hari ini sampai akhir periode, sedangkan tanggal yang sudah lewat dan target yang sudah dicentang tidak berubah. Tanpa centang itu, perubahan dipakai pada periode berikutnya.",
  },
  {
    question: "Kenapa tidak ada pengeluaran rutin hari ini?",
    answer: "Periksa pilihan hari atau tanggal pada pengeluaran rutin. Hari tanpa jadwal memang bisa kosong. Jika periode jatah belum memiliki daftar harian, tambahkan pengeluaran rutin lalu terapkan melalui Beranda.",
  },
  {
    question: "Anggaran pengeluaran rutin itu untuk satu hari?",
    answer: "Ya. Anggaran berlaku untuk satu hari yang dipilih, bukan total satu periode. Sarapan Rp15.000 pada Senin–Jumat berarti anggaran Rp15.000 setiap Senin, Selasa, Rabu, Kamis, dan Jumat dalam periode tersebut. Untuk jadwal tanggal tiap bulan, anggaran berlaku untuk setiap tanggal yang dipilih.",
  },
  {
    question: "Bagaimana mencatat tagihan bulanan seperti listrik?",
    answer: "Buat pengeluaran rutin dengan jadwal Tanggal tiap bulan, misalnya listrik Rp300.000 setiap tanggal 15. Target muncul pada tanggal itu dan langsung disisihkan dari jatah aman sejak awal periode, jadi jatah harianmu tidak turun tiba-tiba saat tagihan datang. Tanggal 29–31 jatuh di hari terakhir pada bulan yang lebih pendek.",
  },
  {
    question: "Bagaimana cara mengatur urutan pengeluaran?",
    answer: "Di daftar Pengeluaran rutin, geser pegangan item atau tekan tombol naik dan turun. Urutan otomatis tersimpan untuk daftar harian yang dibuat berikutnya. Daftar yang sudah ada tetap memakai urutan sebelumnya.",
  },
  {
    question: "Apa arti jatah aman yang negatif?",
    answer: "Saldo tersisa belum cukup untuk sisa anggaran rutin. Anggaran dari hari sebelumnya yang belum dicentang tetap disisihkan, sehingga angka ini bukan tagihan atau utang. Periksa nominal aktual dan pengeluaran tambahan, lalu sesuaikan pengeluaran berikutnya. Hari ini termasuk dalam hari tersisa; setelah periode jatah selesai, jatah harian tidak dihitung lagi.",
  },
  {
    question: "Apakah Jatahin mengambil data dari rekening bank?",
    answer: "Tidak. Jatahin menggunakan nominal yang kamu input sendiri. Mengisi jatah awal tidak melakukan top-up atau transfer uang. Saldo Jatahin dapat berbeda dari saldo rekening jika catatanmu belum lengkap.",
  },
  {
    question: "Bagaimana jatah nabung per hari dihitung?",
    answer: "Sisa yang perlu dikumpulkan dibagi jumlah hari sampai tanggal target, termasuk hari ini, lalu dibulatkan ke atas ke Rp100. Angkanya dihitung ulang setiap hari dari dana yang sudah terkumpul. Kalau kemarin terlewat, jatah hari ini naik sedikit. Kalau kamu menabung lebih banyak, jatahnya turun. Tidak ada utang tabungan yang menumpuk.",
  },
  {
    question: "Bagaimana jika target tabungan lebih panjang dari periode jatah?",
    answer: "Tidak masalah. Periode jatah hanya menyisihkan jatah nabung untuk hari-hari di dalam periode itu. Saat periode berikutnya dibuat, Jatahin menghitung ulang dari dana yang sudah terkumpul. Selama tidak ada periode berjalan, kamu tetap bisa mencatat setoran.",
  },
  {
    question: "Apakah Jatahin memindahkan uang ke tabungan?",
    answer: "Tidak. Kamu sendiri yang memindahkan uangnya ke rekening atau celengan, lalu mencentang Nabung hari ini atau mencatat setoran. Setoran mengurangi saldo periode, tetapi tidak dihitung sebagai pengeluaran. Penarikan juga bisa dicatat agar progres tetap sesuai kenyataan.",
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
