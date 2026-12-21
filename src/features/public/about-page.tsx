import AppLink from "@/components/ui/app-link";
import { KikiMotionArtwork } from "@/components/mascot/kiki-motion-artwork";
import { BudgetFormulas } from "./budget-formulas";

export function AboutPage() {
  return (
    <>
      <header>
        <p className="eyebrow">Kenalan dengan Jatahin</p>
        <h1 className="page-title mt-4">Tentang Jatahin</h1>
        <p className="mt-4 text-sm leading-7 text-muted">
          Jatahin membantu kamu mengatur pengeluaran sehari-hari, baik dari uang saku, penghasilan, maupun uang yang sudah disisihkan. Kamu menentukan jatah yang tersedia, menyusun kebutuhan rutin, menyisihkan tabungan untuk tujuanmu, lalu mencatat yang benar-benar dibayar.
        </p>
      </header>
      <section aria-labelledby="periode-jatah" className="mt-8 border-t border-line/15 pt-6">
        <h2 id="periode-jatah" className="text-xl font-semibold tracking-tight">Satu periode, satu rencana</h2>
        <p className="mt-3 text-sm leading-7 text-muted">
          Periode jatah dimulai dari tanggal yang kamu pilih sampai sehari sebelum tanggal akhir. Jatah untuk periode ini adalah uang yang kamu siapkan sejak tanggal mulai. Kamu bisa menentukan rentang mingguan atau bulanan tanpa mengatur tanggal penerimaan uang terlebih dahulu.
        </p>
        <p className="mt-3 text-sm leading-7 text-muted">
          Pengeluaran rutin berisi anggaran dan jadwalnya: hari dalam seminggu, atau tanggal tiap bulan untuk tagihan seperti listrik. Target dibuat sejak tanggal mulai periode, termasuk tanggal yang sudah lewat, dalam keadaan belum dicentang. Catat pembayaran yang sudah terjadi melalui Riwayat. Jika periode berjalan masih kosong, kamu bisa menambahkan pengeluaran rutin lalu menerapkannya sejak tanggal mulai periode.
        </p>
        <p className="mt-3 text-sm leading-7 text-muted">
          Jatah awal dan tanggal periode tidak bisa diedit setelah disimpan. Perubahan pengeluaran rutin dipakai pada daftar harian yang dibuat berikutnya. Pembayaran, nominal aktual, dan pengeluaran tambahan tetap bisa dikoreksi.
        </p>
      </section>
      <section aria-labelledby="tabungan" className="mt-8 border-t border-line/15 pt-6">
        <h2 id="tabungan" className="text-xl font-semibold tracking-tight">Nabung untuk tujuanmu</h2>
        <p className="mt-3 text-sm leading-7 text-muted">
          Buat target tabungan, misalnya laptop atau liburan, lengkap dengan harga dan kapan ingin tercapai. Jatahin menghitung jatah nabung per hari dan menampilkannya di daftar Nabung hari ini. Centang setelah uangnya kamu pindahkan ke tabungan.
        </p>
        <p className="mt-3 text-sm leading-7 text-muted">
          Jatah nabung disisihkan dari jatah aman per hari, jadi uang untuk tabungan tidak ikut terpakai belanja. Setoran mengurangi saldo periode, tetapi tidak dihitung sebagai pengeluaran. Jika ada hari yang terlewat, kekurangannya disebar ke sisa hari tanpa menjadi utang. Periode jatah hanya menanggung bagian tabungan untuk hari-harinya sendiri, jadi target yang lebih panjang dari periode tetap aman.
        </p>
      </section>
      <section aria-labelledby="teman-harian" className="mt-7 flex items-start gap-4">
        <KikiMotionArtwork pose="ready" className="h-24 w-24 shrink-0" />
        <div>
          <h2 id="teman-harian" className="text-lg font-semibold">Ditemani Kiki</h2>
          <p className="mt-2 text-sm leading-6 text-muted">
            Kiki makan satu suap saat kamu mencentang pembayaran. Jika pengeluaran hari itu melewati anggaran, Kiki memegang perut sebagai pengingat untuk mengecek catatanmu.
          </p>
        </div>
      </section>
      <BudgetFormulas />
      <section aria-labelledby="data-catatan" className="mt-8 border-t border-line/15 pt-6">
        <h2 id="data-catatan" className="text-xl font-semibold tracking-tight">Catatanmu, kendalimu</h2>
        <p className="mt-3 text-sm leading-7 text-muted">
          Semua nominal dicatat manual dalam rupiah. Jatahin tidak mengambil saldo rekening atau melakukan transfer uang. Tabungan juga dicatat manual: kamu sendiri yang memindahkan uangnya. Kamu masuk dengan Google dan bisa meninjau catatan, termasuk setoran tabungan, lewat Riwayat.
        </p>
        <AppLink href="/kebijakan-privasi" className="mt-3 inline-flex min-h-11 items-center text-sm font-semibold text-accent underline underline-offset-4">Baca Kebijakan Privasi</AppLink>
      </section>
      <AppLink href="/masuk" className="primary mt-7 w-full">Mulai mengatur jatah</AppLink>
      <div className="mt-4 flex flex-wrap justify-between gap-3 text-sm">
        <AppLink href="/" className="inline-flex min-h-11 items-center text-accent">Kembali ke homepage</AppLink>
        <AppLink href="/cara-pakai" className="inline-flex min-h-11 items-center text-accent">Lihat panduan langkah demi langkah</AppLink>
      </div>
    </>
  );
}
