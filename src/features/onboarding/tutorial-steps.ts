export const tutorialSteps = [
  {
    title: "Halo, aku Kiki. Mulai dari tanggal gajian, yuk.",
    description: "Atur tanggal biasanya kamu menerima gaji di Profil. Setelah menyimpannya, kamu langsung menuju Beranda.",
    tip: "Tanggal gajian bisa kamu ubah di Profil kapan saja.",
  },
  {
    title: "Gajian masuk? Mulai periode jatah, yuk.",
    description: "Di Beranda, pilih Mulai periode jatah dan masukkan saldo awal yang ingin kamu pakai sampai gajian berikutnya. Periksa tanggal mulai dan akhirnya sebelum menyimpan.",
    tip: "Saldo awal adalah dana yang kamu sisihkan, tidak harus seluruh gajimu.",
  },
  {
    title: "Isi rantang kita dengan pengeluaran rutin.",
    description: "Pilih Tambah pengeluaran rutin di Beranda. Isi nama, biaya per hari, dan pilih hari pengeluarannya. Susun semua kebutuhanmu, lalu pilih Terapkan ke periode jatah ini jika periode jatah belum memiliki target.",
    tip: "Rencana harian mengikuti hari yang dipilih. Untuk periode kosong, penerapannya dimulai hari ini. Perubahan setelah target dibuat berlaku pada periode jatah berikutnya.",
  },
  {
    title: "Sudah dibayar? Centang, aku ikut makan.",
    description: "Buka Hari Ini dan centang pengeluaran rutin yang sudah dibayar. Kalau nominalnya berbeda dari rencana, sesuaikan jumlah yang dibayar. Belanja di luar rencana bisa dicatat lewat tombol Tambah.",
    tip: "Riwayat menyimpan catatanmu dan memungkinkan koreksi jika ada yang terlewat.",
  },
  {
    title: "Cek jatah aman sebelum belanja lagi.",
    description: "Di Beranda, saldo sisa dikurangi target yang belum dibayar, lalu dibagi hari tersisa. Itulah jatah aman per hari. Angka negatif berarti dana belum cukup untuk rencanamu.",
    tip: "Setelah tutorial ini, ikuti arahan di Beranda. Kalau lupa, buka Panduan Kiki di Profil.",
  },
] as const;

export function shouldShowTutorial(seen: boolean, hasTargets: boolean) {
  return !seen && !hasTargets;
}
