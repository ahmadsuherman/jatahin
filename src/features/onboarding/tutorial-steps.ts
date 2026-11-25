export const tutorialSteps = [
  {
    title: "Halo, aku Kiki. Mulai dari jatahmu, yuk.",
    description: "Di Beranda, pilih Mulai periode jatah. Isi Jatah untuk periode ini, lalu pilih tanggal mulai dan akhir. Kamu bisa memakai uang saku, penghasilan, atau uang yang sudah kamu sisihkan.",
    tip: "Jatah berlaku sampai sehari sebelum tanggal akhir. Jatah awal dan tanggal tidak bisa diubah setelah disimpan, jadi periksa sebelum menyetujuinya.",
  },
  {
    title: "Isi rantang kita dengan pengeluaran rutin.",
    description: "Pilih Tambah pengeluaran rutin di Beranda. Isi nama, biaya per hari, dan pilih hari pengeluarannya. Susun semua kebutuhanmu, lalu pilih Terapkan ke periode jatah ini jika periode jatah belum memiliki target.",
    tip: "Target dibuat sejak tanggal mulai periode, termasuk tanggal yang sudah lewat. Target belum dicentang sampai kamu mencatat pembayaran. Perubahan setelah target dibuat berlaku pada periode berikutnya.",
  },
  {
    title: "Sudah dibayar? Centang, aku ikut makan.",
    description: "Buka Hari Ini dan centang pengeluaran rutin yang sudah dibayar. Kalau nominalnya berbeda dari rencana, sesuaikan jumlah yang dibayar. Belanja di luar rencana bisa dicatat lewat tombol Tambah.",
    tip: "Riwayat menyimpan catatanmu dan memungkinkan koreksi jika ada yang terlewat.",
  },
  {
    title: "Cek jatah aman sebelum belanja lagi.",
    description: "Di Beranda, saldo sisa dikurangi sisa anggaran rutin dan jatah nabung, lalu dibagi hari tersisa. Itulah jatah aman per hari. Angka negatif berarti dana belum cukup untuk rencanamu.",
    tip: "Punya barang impian? Buat target di Tabungan, nanti aku hitungkan jatah nabung harianmu. Kalau lupa, buka Panduan Kiki di Pengaturan.",
  },
  {
    title: "Ingin mengecek jatah dengan lebih privat?",
    description: "Tekan tombol mata di samping Saldo yang tersisa pada Beranda untuk menyembunyikan semua nominal. Tekan lagi saat ingin melihatnya kembali.",
    tip: "Pilihan ini tersimpan di perangkatmu. Untuk mengubah nominal pengeluaran, tampilkan angka terlebih dahulu.",
  },
] as const;

export function shouldShowTutorial(seen: boolean, hasTargets: boolean) {
  return !seen && !hasTargets;
}
