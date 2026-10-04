const steps = [
  {
    title: "Atur tanggal gajian di Profil",
    text: "Tanggal ini membantu mengisi perkiraan gajian berikutnya saat membuat cycle. Jika tanggal 29–31 tidak ada pada suatu bulan, perkiraan mengikuti hari terakhir bulan tersebut. Kamu tetap memeriksa dan memilih tanggal cycle yang sebenarnya.",
  },
  {
    title: "Buat cycle dari Beranda",
    text: "Masukkan deposit sebagai saldo awal, tanggal mulai, dan tanggal gajian berikutnya. Periode berjalan sampai sehari sebelum gajian berikutnya. Periksa semuanya sebelum mencentang persetujuan: deposit dan tanggal cycle tidak bisa diedit setelah disimpan. Deposit tidak memindahkan uang dari rekeningmu.",
  },
  {
    title: "Tambah rutinitas, lalu terapkan",
    text: "Pilih Tambah rutinitas di Beranda atau Template rutinitas di Profil. Isi nama pengeluaran, nominal target, dan hari aktif. Jika cycle belum punya target, pilih Terapkan ke cycle ini untuk membuat target mulai hari penerapan. Jika template sudah ada sebelum cycle dibuat, target terbentuk saat pembuatan cycle.",
  },
  {
    title: "Centang pembayaran di Hari Ini",
    text: "Centang rutinitas setelah dibayar dan sesuaikan nominal aktual jika berbeda dari rencana. Kamu bisa mengoreksi nominal atau membatalkan centang. Kiki makan satu suap setelah pembayaran rutin berhasil disimpan; ia kekenyangan jika total pengeluaran hari itu melewati target.",
  },
  {
    title: "Catat tambahan dan cek jatah aman",
    text: "Gunakan tombol Tambah untuk pengeluaran di luar rutinitas. Beranda menghitung saldo dari pembayaran aktual dan tambahan, lalu mencadangkan seluruh target yang belum dibayar untuk menghitung jatah aman per hari. Riwayat membantu mengecek dan mengoreksi catatan cycle sebelumnya.",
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
