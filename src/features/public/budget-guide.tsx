const steps = [
  {
    title: "Atur tanggal gajian di Profil",
    text: "Tanggal ini membantu mengisi perkiraan gajian berikutnya saat membuat periode jatah. Jika tanggal 29–31 tidak ada pada suatu bulan, perkiraan mengikuti hari terakhir bulan tersebut. Kamu tetap memeriksa dan memilih tanggal periode jatah yang sebenarnya.",
  },
  {
    title: "Mulai periode jatah dari Beranda",
    text: "Periode jatah adalah rentang waktu untuk mengatur uangmu sampai gajian berikutnya. Masukkan saldo awal, tanggal mulai, dan tanggal gajian berikutnya. Jatah berlaku sampai sehari sebelum gajian berikutnya. Periksa sebelum menyetujui: saldo awal dan tanggal tidak bisa diedit setelah disimpan. Ini hanya pencatatan, bukan transfer uang.",
  },
  {
    title: "Tambah pengeluaran rutin, lalu terapkan",
    text: "Pilih Tambah pengeluaran rutin di Beranda atau Pengeluaran rutin di Profil. Isi nama, anggaran untuk satu hari, dan pilih hari pengeluarannya. Contohnya sarapan Rp15.000 setiap Senin–Jumat: setiap hari yang dipilih mendapat anggaran Rp15.000. Jika periode masih kosong, pilih Terapkan ke periode jatah ini untuk membuat daftar harian mulai hari ini. Pengeluaran yang sudah disimpan sebelum periode dimulai langsung masuk ke daftar harian saat periode dibuat.",
  },
  {
    title: "Centang pembayaran di Hari Ini",
    text: "Centang pengeluaran rutin setelah dibayar dan sesuaikan nominal aktual jika berbeda dari rencana. Kamu bisa mengoreksi nominal atau membatalkan centang. Kiki makan satu suap setelah pembayaran rutin berhasil disimpan; ia kekenyangan jika total pengeluaran hari itu melewati target.",
  },
  {
    title: "Catat tambahan dan cek jatah aman",
    text: "Gunakan tombol Tambah untuk belanja di luar rencana. Beranda menghitung saldo dari pembayaran dan pengeluaran tambahan, lalu menyisihkan anggaran yang belum dibayar untuk menghitung jatah aman per hari: (saldo sisa − target tersisa) ÷ hari tersisa. Hari ini ikut dihitung. Riwayat membantu mengecek dan mengoreksi catatan periode sebelumnya.",
  },
];

export function BudgetGuide() {
  return (
    <ol className="mt-8 space-y-7">
      {steps.map((step, index) => (
        <li key={step.title} className="border-t border-line/15 pt-6">
          <p className="eyebrow">Langkah {index + 1}</p>
          <h2 className="mt-3 text-xl font-semibold tracking-tight">{step.title}</h2>
          <p className="mt-3 text-sm leading-7 text-muted">{step.text}</p>
        </li>
      ))}
    </ol>
  );
}
