const calculations = [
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

export function BudgetFormulas() {
  return (
    <section aria-labelledby="perhitungan-jatah" className="mt-9 border-t border-line/15 pt-7">
      <p className="eyebrow">Angkanya datang dari mana?</p>
      <h2 id="perhitungan-jatah" className="mt-3 text-2xl font-semibold tracking-tight">Cara Jatahin menghitung</h2>
      <dl className="mt-5 divide-y divide-line/15">
        {calculations.map((item) => (
          <div key={item.title} className="py-5 first:pt-0">
            <dt className="text-sm font-semibold">{item.title}</dt>
            <dd className="mt-2">
              <p className="text-sm font-medium leading-6 text-accent">{item.formula}</p>
              <p className="mt-2 text-sm leading-6 text-muted">{item.explanation}</p>
            </dd>
          </div>
        ))}
      </dl>
      <div className="glass mt-2 p-5">
        <h3 className="text-lg font-semibold">Jatah aman per hari</h3>
        <div className="my-5 text-center text-sm font-semibold leading-6 text-accent" aria-label="Saldo tersisa dikurangi sisa anggaran rutin dan jatah nabung sisa periode, dibagi hari tersisa">
          <p className="border-b border-accent/25 pb-3">Saldo tersisa − sisa anggaran rutin − jatah nabung sisa periode</p>
          <p className="pt-3">Hari tersisa</p>
        </div>
        <p className="text-sm leading-6 text-muted">
          Ini ruang belanja di luar kebutuhan rutin dan tabungan yang sudah dicadangkan, selama semua catatanmu lengkap. Tanpa target tabungan aktif, bagian jatah nabung bernilai nol.
        </p>
        <ul className="mt-4 space-y-3 text-sm leading-6 text-muted">
          <li>Hari ini ikut dihitung. Tanggal akhir adalah batas periode dan tidak ikut dihitung. Kamu bisa memulai periode berikutnya pada tanggal tersebut.</li>
          <li>Hasil dibulatkan ke bawah ke rupiah utuh. Setelah periode selesai, jatah aman per hari tidak dihitung lagi.</li>
          <li>Jika hasilnya negatif, saldo tersisa belum cukup untuk seluruh anggaran rutin dan tabungan yang direncanakan. Periksa catatan, kurangi pengeluaran berikutnya, atau perpanjang waktu target tabungan.</li>
        </ul>
      </div>
    </section>
  );
}
