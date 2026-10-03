export const tutorialSteps = [
  {
    title: "Halo, aku Kiki. Mulai dari tanggal gajian, yuk.",
    description: "Buka Profil dan atur tanggal biasanya kamu menerima gaji. Ini membantu Jatahin menentukan akhir periode anggaranmu.",
    tip: "Tanggal gajian bisa kamu ubah di Profil kapan saja.",
  },
  {
    title: "Gajian masuk? Buat cycle dulu.",
    description: "Di Beranda, pilih Buat cycle dan masukkan deposit yang ingin kamu pakai sampai gajian berikutnya. Periksa tanggal mulai dan akhirnya sebelum menyimpan.",
    tip: "Deposit adalah dana yang kamu sisihkan, tidak harus seluruh gajimu.",
  },
  {
    title: "Isi rantang kita dengan rutinitas.",
    description: "Pilih Tambah rutinitas di Beranda. Isi nama, nominal, dan hari aktifnya. Susun semua kebutuhanmu, lalu pilih Terapkan ke cycle ini jika cycle belum memiliki target.",
    tip: "Target mengikuti hari aktif. Untuk cycle kosong, penerapannya dimulai hari ini. Perubahan setelah target dibuat berlaku pada cycle berikutnya.",
  },
  {
    title: "Sudah dibayar? Centang, aku ikut makan.",
    description: "Buka Hari Ini dan centang rutinitas yang sudah dibayar. Kalau nominalnya berbeda dari rencana, ubah aktualnya. Belanja di luar rencana bisa dicatat lewat tombol Tambah.",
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
