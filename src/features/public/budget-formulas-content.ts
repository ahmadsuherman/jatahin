export const calculations = [
  {
    title: "Total terpakai",
    formula: "Pembayaran rutin + pengeluaran tambahan",
    explanation: "Pembayaran memakai nominal aktual yang kamu catat, bukan anggaran awal. Pengeluaran yang belum dicentang belum mengurangi saldo.",
  },
  {
    title: "Saldo tersisa",
    formula: "Jatah awal − total terpakai − ditabung periode ini",
    explanation: "Saldo ini mengikuti catatanmu di Jatahin. Setoran tabungan mengurangi saldo, tetapi tidak dihitung sebagai pengeluaran. Catatan yang belum lengkap bisa membuat saldo berbeda dari uang yang sebenarnya tersedia.",
  },
  {
    title: "Sisa anggaran rutin",
    formula: "Jumlah anggaran semua pengeluaran rutin yang belum dicentang",
    explanation: "Termasuk pengeluaran dari hari sebelumnya yang belum tercatat. Dana ini tetap dicadangkan agar kebutuhan rutin tidak terlupakan.",
  },
  {
    title: "Jatah nabung per hari",
    formula: "(Harga target − sudah terkumpul) ÷ hari tersisa sampai tanggal target",
    explanation: "Dibulatkan ke atas ke Rp100 dan dihitung ulang setiap hari. Hari yang terlewat disebar ke sisa hari. Periode jatah hanya menyisihkan jatah nabung untuk hari-hari dalam periode itu.",
  },
];

export const safeDailyFormula = "(Saldo tersisa − sisa anggaran rutin − jatah nabung sisa periode) ÷ hari tersisa";
export const safeDailySummary = "Ini ruang belanja di luar kebutuhan rutin dan tabungan yang sudah dicadangkan, selama semua catatanmu lengkap. Tanpa target tabungan aktif, bagian jatah nabung bernilai nol.";
export const safeDailyNotes = ["Hari ini ikut dihitung. Tanggal akhir adalah batas periode dan tidak ikut dihitung. Kamu bisa memulai periode berikutnya pada tanggal tersebut.", "Hasil dibulatkan ke bawah ke rupiah utuh. Setelah periode selesai, jatah aman per hari tidak dihitung lagi.", "Jika hasilnya negatif, saldo tersisa belum cukup untuk seluruh anggaran rutin dan tabungan yang direncanakan. Periksa catatan, kurangi pengeluaran berikutnya, atau perpanjang waktu target tabungan."];
