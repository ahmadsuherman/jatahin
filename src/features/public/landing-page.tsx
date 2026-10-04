import AppLink from "@/components/ui/app-link";
import { KikiMascot } from "@/components/mascot/kiki-mascot";
import { Icon } from "@/components/ui/icon";

export function LandingPage() {
  return (
    <>
      <section aria-labelledby="jatahin-title">
        <p className="eyebrow">Budget harian, dari gajian ke gajian</p>
        <h1 id="jatahin-title" className="mt-6 text-4xl font-semibold leading-[1.1] tracking-[-.055em]">
          Jatahin.<br />
          Atur jatah hari ini,<br />
          <span className="text-accent">tenang sampai gajian.</span>
        </h1>
        <p className="mt-5 text-sm leading-7 text-muted">
          Jatahin membantu kamu merencanakan budget harian, mencatat pengeluaran,
          dan melihat sisa dana sampai gajian berikutnya. Mulai dari rutinitas
          yang sudah kamu jalani, ditemani Kiki si kucing oren pembawa rantang.
        </p>
        <AppLink href="/masuk" className="primary mt-7 w-full">
          Mulai mengatur jatah <Icon name="arrow" className="h-4 w-4" />
        </AppLink>
        <AppLink href="/cara-pakai" className="mt-4 inline-flex min-h-11 items-center text-sm font-semibold text-accent underline underline-offset-4">
          Lihat cara pakainya dulu
        </AppLink>
      </section>
      <KikiMascot welcome />
      <section aria-labelledby="cara-kerja" className="border-t border-line/15 pt-8">
        <h2 id="cara-kerja" className="text-2xl font-semibold tracking-tight">
          Dari dana tersedia,<br />ke rencana sehari-hari.
        </h2>
        <ol className="mt-7 space-y-7">
          <li>
            <p className="eyebrow">01 / Tentukan periode</p>
            <h3 className="mt-2 text-lg font-semibold">Mulai dengan deposit dan cycle</h3>
            <p className="mt-2 text-sm leading-7 text-muted">
              Masukkan dana yang ingin kamu atur, tanggal mulai, dan gajian
              berikutnya. Deposit adalah catatan saldo awal; tidak ada transfer uang.
            </p>
          </li>
          <li>
            <p className="eyebrow">02 / Susun rutinitas</p>
            <h3 className="mt-2 text-lg font-semibold">Beri pengeluaran rutin tempatnya</h3>
            <p className="mt-2 text-sm leading-7 text-muted">
              Tambahkan sarapan, makan siang, transportasi, atau rutinitas lain
              beserta nominal dan hari aktifnya. Jika cycle masih kosong, terapkan
              rutinitas untuk membuat target mulai hari ini.
            </p>
          </li>
          <li>
            <p className="eyebrow">03 / Catat pemakaian</p>
            <h3 className="mt-2 text-lg font-semibold">Centang yang sudah dibayar</h3>
            <p className="mt-2 text-sm leading-7 text-muted">
              Sesuaikan nominal aktual dan catat pengeluaran tambahan. Saldo serta
              riwayat mengikuti catatanmu. Setiap pembayaran rutin tersimpan,
              Kiki makan satu suap.
            </p>
          </li>
        </ol>
      </section>
      <section aria-labelledby="jatah-aman" className="glass mt-9 p-6">
        <p className="eyebrow">Ruang untuk hari berikutnya</p>
        <h2 id="jatah-aman" className="mt-3 text-2xl font-semibold tracking-tight">
          Berapa jatah aman per hari?
        </h2>
        <p className="mt-4 text-sm leading-7 text-muted">
          Setelah target rutin yang belum dibayar dicadangkan, Jatahin menghitung
          ruang belanja tambahan untuk hari yang tersisa.
        </p>
        <p className="mt-5 border-l-2 border-accent/40 pl-4 text-sm font-medium leading-7">
          (Saldo sisa − target tersisa) ÷ hari tersisa
        </p>
        <p className="mt-4 text-sm leading-7 text-muted">
          Hari ini ikut dihitung. Hasil negatif berarti rencana melebihi dana
          yang tersisa. Perhitungan bergantung pada kelengkapan catatanmu.
        </p>
      </section>
      <section className="mt-9" aria-labelledby="catatan-pribadi">
        <h2 id="catatan-pribadi" className="text-2xl font-semibold tracking-tight">Catat dengan jelas, pahami datamu.</h2>
        <p className="mt-4 text-sm leading-7 text-muted">
          Masuk dengan Google untuk mengakses anggaran milikmu. Jatahin tidak
          terhubung ke rekening bank. Kebijakan Privasi menjelaskan data akun,
          catatan anggaran, dan masukan yang kamu kirim.
        </p>
        <AppLink href="/kebijakan-privasi" className="mt-3 inline-flex min-h-11 items-center text-sm font-semibold text-accent underline underline-offset-4">
          Baca Kebijakan Privasi
        </AppLink>
      </section>
    </>
  );
}
