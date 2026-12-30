// Langkah Product Tour Kiki. `targets` adalah anchor [data-tour] yang disorot,
// dicoba berurutan; langkah tanpa target (atau target tidak ditemukan) tampil
// sebagai kartu di tengah layar. Tour berjalan di Beranda.
export interface TourStep {
  title: string;
  description: string;
  tip?: string;
  targets?: readonly string[];
}

export const TOUR_ROUTE = "/beranda";

export const tutorialSteps: readonly TourStep[] = [
  {
    title: "Halo, aku Kiki! Yuk keliling sebentar.",
    description: "Aku akan menunjukkan bagian penting Jatahin satu per satu, langsung di layar. Cuma sebentar, kok.",
    tip: "Kamu bisa melewati tur kapan saja dan membukanya lagi dari Pengaturan → Panduan Kiki.",
  },
  {
    title: "Mulai dari jatahmu.",
    description: "Periode jatah berisi uang yang kamu siapkan untuk rentang waktu tertentu, misalnya seminggu atau sebulan. Setelah dibuat, saldo yang tersisa dan jatah aman per hari tampil di sini.",
    tip: "Jatah aman = saldo dikurangi anggaran rutin dan jatah nabung yang belum dicatat, lalu dibagi hari tersisa.",
    targets: ["saldo", "mulai-periode"],
  },
  {
    title: "Isi rantang dengan pengeluaran rutin.",
    description: "Tambahkan kebutuhan yang berulang seperti sarapan atau bensin, lengkap dengan anggaran dan jadwalnya: hari tertentu, atau tanggal tiap bulan untuk tagihan seperti listrik. Jatahin mengubahnya menjadi daftar harian.",
    tip: "Bisa juga diisi lewat suara, misalnya \"Sarapan 15 ribu setiap Senin sampai Jumat\".",
    targets: ["rutin"],
  },
  {
    title: "Sudah dibayar? Centang di Hari Ini.",
    description: "Buka Hari Ini untuk mencentang pengeluaran rutin yang sudah dibayar. Kalau nominalnya berbeda, ubah nominal aktualnya. Setiap centang, aku ikut makan satu suap.",
    targets: ["nav-hari-ini"],
  },
  {
    title: "Belanja di luar rencana? Tambah.",
    description: "Catat pengeluaran tambahan lewat tombol Tambah. Isi manual, ucapkan lewat suara, atau foto struknya. Tahan tombolnya untuk membuka menu cepat ke pengeluaran rutin dan tabungan.",
    tip: "Suara hanya diterima jika menyebut untuk apa, kapan, dan berapa.",
    targets: ["nav-tambah"],
  },
  {
    title: "Nabung untuk barang impian.",
    description: "Buat target tabungan, lalu aku hitungkan jatah nabung per hari. Centang Nabung hari ini setelah uangnya kamu pindahkan ke tabungan.",
    tip: "Jatah nabung ikut disisihkan dari jatah aman, jadi uangnya tidak terpakai belanja.",
    targets: ["nabung", "nav-pengaturan"],
  },
  {
    title: "Lihat perjalanan uangmu di Riwayat.",
    description: "Riwayat menyimpan semua periode jatah, laporan uang masuk dan keluar, grafik, serta mode Kalender untuk melihat pengeluaran hari demi hari.",
    targets: ["nav-riwayat"],
  },
  {
    title: "Semua pengaturan ada di sini.",
    description: "Kelola pengeluaran rutin, tabungan, pengingat Kiki, dan akses API dari Pengaturan. Tur ini juga bisa dibuka lagi lewat Panduan Kiki.",
    tip: "Ingin lebih privat? Tekan tombol mata di Beranda untuk menyembunyikan semua nominal.",
    targets: ["nav-pengaturan"],
  },
];

// Tur halaman: tampil sekali saat pertama kali membuka halaman tersebut.
export const pageTours = {
  "periode-baru": [
    {
      title: "Saatnya membuat periode jatah.",
      description: "Di halaman ini kamu menentukan uang yang disiapkan dan rentang waktunya. Aku temani isi satu per satu, ya.",
    },
    {
      title: "Cek pengeluaran rutin dulu.",
      description: "Pengeluaran rutin akan menjadi target harian sejak tanggal mulai. Kalau belum ada, kamu tetap bisa menambahkannya setelah periode dibuat.",
      targets: ["periode-rutin"],
    },
    {
      title: "Isi jatah untuk periode ini.",
      description: "Masukkan uang yang kamu siapkan sejak tanggal mulai, misalnya gaji atau uang saku bulan ini.",
      tip: "Sisa periode sebelumnya tidak dipindahkan otomatis.",
      targets: ["periode-jatah"],
    },
    {
      title: "Pilih rentang waktunya.",
      description: "Tanggal akhir tidak ikut dihitung, jadi jatah berlaku sampai sehari sebelumnya. Panjang periode maksimal 62 hari.",
      targets: ["periode-tanggal"],
    },
    {
      title: "Baca ringkasannya.",
      description: "Bagian ini menjelaskan target harian dan jatah nabung yang akan disisihkan dari periode ini.",
      targets: ["periode-ringkasan"],
    },
    {
      title: "Centang, lalu mulai.",
      description: "Periksa lagi nominal dan tanggalnya, karena keduanya tidak bisa diubah setelah disimpan. Centang persetujuan ini, lalu tekan Saya setuju, mulai periode jatah di bawahnya.",
      targets: ["periode-mulai"],
    },
  ],
  "pengeluaran-rutin": [
    {
      title: "Ini rantang pengeluaran rutinmu.",
      description: "Simpan kebutuhan yang berulang, seperti makan atau bensin. Daftar ini mengisi rencana harian di periode jatahmu.",
    },
    {
      title: "Malas mengetik? Pakai suara.",
      description: "Sebutkan nama, anggaran per hari, dan harinya, lalu formulirnya terisi otomatis. Periksa dulu sebelum disimpan.",
      tip: "Contoh: \"Sarapan 15 ribu setiap Senin sampai Jumat\".",
      targets: ["rutin-suara", "rutin-isi"],
    },
    {
      title: "Nama dan anggarannya.",
      description: "Anggaran dihitung untuk satu kali, per hari atau per tanggal yang dipilih. Misalnya Rp15.000 untuk sarapan, bukan total seminggu.",
      targets: ["rutin-isi"],
    },
    {
      title: "Pilih jadwalnya.",
      description: "Pilih hari dalam seminggu, misalnya sarapan Senin–Jumat, atau tanggal tiap bulan, misalnya listrik tanggal 15. Hari yang tidak dipilih tidak punya target.",
      targets: ["rutin-hari"],
    },
    {
      title: "Simpan ke daftar.",
      description: "Pengeluaran yang tersimpan muncul di daftar dan bisa diubah atau diarsipkan kapan saja.",
      tip: "Sudah punya periode jatah berjalan? Centang Tambahkan juga ke periode jatah ini agar targetnya langsung masuk mulai hari ini.",
      targets: ["rutin-simpan"],
    },
  ],
} as const satisfies Record<string, readonly TourStep[]>;

export type PageTourId = keyof typeof pageTours;
export const pageTourIds = Object.keys(pageTours) as PageTourId[];

// `toursSeen` disimpan sebagai daftar id dipisah koma.
export function hasSeenTour(toursSeen: string, id: PageTourId) {
  return toursSeen.split(",").includes(id);
}

export function withSeenTour(toursSeen: string, id: PageTourId) {
  return hasSeenTour(toursSeen, id) ? toursSeen : [...toursSeen.split(",").filter(Boolean), id].join(",");
}

export function shouldShowTutorial(seen: boolean, hasTargets: boolean) {
  return !seen && !hasTargets;
}
