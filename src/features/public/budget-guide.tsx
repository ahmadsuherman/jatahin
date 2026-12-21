const steps = [
  {
    title: "Mulai periode jatah dari Beranda",
    text: "Isi Jatah untuk periode ini, tanggal mulai, dan tanggal akhir sesuai kebutuhanmu, misalnya mingguan atau bulanan. Jatah berlaku sampai sehari sebelum tanggal akhir. Periksa sebelum menyetujui: jatah awal dan tanggal tidak bisa diedit setelah disimpan. Ini hanya pencatatan, bukan transfer uang. Selama ada periode berjalan, kamu belum bisa membuat periode baru.",
  },
  {
    title: "Tambah pengeluaran rutin, lalu terapkan",
    text: "Pilih Tambah pengeluaran rutin di Beranda atau Pengeluaran rutin di Pengaturan. Isi nama, anggaran, lalu pilih jadwalnya: hari dalam seminggu, atau tanggal tiap bulan untuk tagihan seperti listrik. Contohnya sarapan Rp15.000 setiap Senin–Jumat, atau listrik Rp300.000 setiap tanggal 15. Target dibuat sejak tanggal mulai periode. Jika periode berjalan masih kosong, pilih Terapkan ke periode jatah ini. Jika sudah berisi, centang Tambahkan juga ke periode jatah ini saat menyimpan. Target tanggal lampau tetap belum dicentang; catat pembayaran yang sudah terjadi melalui Riwayat.",
  },
  {
    title: "Centang pembayaran di Hari Ini",
    text: "Centang pengeluaran rutin setelah dibayar dan sesuaikan nominal aktual jika berbeda dari rencana. Kamu bisa mengoreksi nominal atau membatalkan centang. Kiki makan satu suap setelah pembayaran rutin berhasil disimpan; ia kekenyangan jika total pengeluaran hari itu melewati target.",
  },
  {
    title: "Catat tambahan dan cek jatah aman",
    text: "Gunakan tombol Tambah untuk belanja di luar rencana. Beranda menghitung saldo dari pembayaran dan pengeluaran tambahan, lalu menyisihkan sisa anggaran rutin dan jatah nabung untuk menghitung jatah aman per hari: (saldo sisa − sisa anggaran rutin − jatah nabung sisa periode) ÷ hari tersisa. Hari ini ikut dihitung. Pengeluaran tanggal sebelumnya bisa dicatat melalui Riwayat agar saldo sesuai.",
  },
  {
    title: "Nabung untuk target",
    text: "Buka Tabungan di Pengaturan atau dari Beranda, lalu pilih Buat target tabungan. Isi untuk apa, harganya, dana yang sudah terkumpul, dan kapan ingin tercapai, baik dalam minggu, bulan, maupun tanggal tertentu. Jatahin langsung menghitung jatah nabung per hari. Setiap hari, centang Nabung hari ini setelah uangnya kamu pindahkan ke tabungan. Setoran dan penarikan bisa dicatat atau dikoreksi dari halaman target, dan semuanya terlihat di Riwayat.",
  },
  {
    title: "Sembunyikan nominal jika perlu",
    text: "Tekan tombol mata pada Beranda untuk menyembunyikan semua nominal, termasuk saldo dan daftar pengeluaran hari ini. Pilihan tersimpan di perangkatmu. Tampilkan kembali angka saat ingin melihat atau mengubah nominal.",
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
