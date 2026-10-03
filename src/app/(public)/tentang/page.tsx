import type { Metadata } from "next";
import AppLink from "@/components/ui/app-link";
import { BrandLogo } from "@/components/brand/brand-logo";
import { KikiMascot } from "@/components/mascot/kiki-mascot";
import { Icon } from "@/components/ui/icon";
import { ThemeToggle } from "@/components/shell/theme-provider";
import { siteDescription, siteMetadata } from "@/lib/seo";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Atur budget harian sampai gajian",
  description: siteDescription,
  alternates: { canonical: "/tentang" },
  openGraph: { ...siteMetadata.openGraph, url: "/tentang" },
};

export default function AboutPage() {
  return (
    <div className="px-5 pt-[max(1.5rem,env(safe-area-inset-top))]">
      <header className="flex items-center justify-between gap-4">
        <AppLink
          href="/tentang"
          aria-label="Jatahin"
          className="flex items-center gap-2 text-xl font-semibold tracking-tight"
        >
          <BrandLogo />
        </AppLink>
        <div className="flex items-center gap-3">
          <ThemeToggle />
          <AppLink href="/masuk" className="secondary">
            Masuk
          </AppLink>
        </div>
      </header>
      <main id="main-content" className="py-10">
        <section className="max-w-3xl">
          <p className="eyebrow">Budgeting harian, dari gajian ke gajian</p>
          <h1 className="mt-6 text-4xl font-semibold leading-[1.08] tracking-[-.055em]">
            Beri setiap rupiah
            <br />
            <span className="text-accent">tempatnya.</span>
          </h1>
          <p className="mt-5 text-sm leading-7 text-muted">
            Jatahin membantu kamu mengatur budget harian, mencatat pengeluaran,
            dan melihat sisa dana sampai gajian berikutnya. Mulai dari rutinitas
            yang sudah kamu jalani.
          </p>
          <AppLink
            href="/masuk"
            className="primary mt-8 inline-flex items-center gap-3"
          >
            Mulai mengatur jatah <Icon name="arrow" className="h-4 w-4" />
          </AppLink>
        </section>
        <KikiMascot welcome />
        <section
          aria-labelledby="cara-kerja"
          className="border-t border-line/15 pt-10"
        >
          <h2 id="cara-kerja" className="text-2xl font-semibold tracking-tight">
            Satu rencana, sampai gajian berikutnya.
          </h2>
          <ol className="mt-8 grid gap-8">
            <li>
              <p className="eyebrow">01 / Mulai dari dana tersedia</p>
              <h3 className="mt-3 text-lg font-semibold">Tentukan jatahmu</h3>
              <p className="mt-3 text-sm leading-7 text-muted">
                Atur tanggal gajian dan masukkan deposit untuk satu periode.
                Dana ini menjadi saldo awal yang ingin kamu gunakan.
              </p>
            </li>
            <li>
              <p className="eyebrow">02 / Ikuti rutinitasmu</p>
              <h3 className="mt-3 text-lg font-semibold">Buat target harian</h3>
              <p className="mt-3 text-sm leading-7 text-muted">
                Buat template sarapan, makan siang, atau pengeluaran rutin lain
                beserta hari aktifnya. Jatahin menyiapkan target untuk setiap
                tanggal dalam periode itu.
              </p>
            </li>
            <li>
              <p className="eyebrow">03 / Catat yang terpakai</p>
              <h3 className="mt-3 text-lg font-semibold">
                Pantau pengeluaran aktual
              </h3>
              <p className="mt-3 text-sm leading-7 text-muted">
                Centang pembayaran, sesuaikan nominal aktual, dan catat
                pengeluaran tambahan. Saldo diperbarui berdasarkan catatanmu.
              </p>
            </li>
          </ol>
        </section>
        <section
          className="glass mt-10 grid gap-7 p-7"
          aria-labelledby="jatah-aman"
        >
          <div>
            <p className="eyebrow">Ruang untuk hari berikutnya</p>
            <h2
              id="jatah-aman"
              className="mt-3 text-2xl font-semibold tracking-tight"
            >
              Apa itu jatah aman per hari?
            </h2>
          </div>
          <div className="space-y-4 text-sm leading-7 text-muted">
            <p>
              Jatah aman memperkirakan ruang belanja tambahan setelah target
              rutin yang belum dibayar dicadangkan. Perhitungannya: saldo sisa
              dikurangi target tersisa, lalu dibagi jumlah hari tersisa.
            </p>
            <p>
              Hari ini ikut dihitung. Jika hasilnya negatif, rencana pengeluaran
              sudah melebihi dana yang tersisa. Saat periode selesai, jatah
              harian tidak dihitung lagi.
            </p>
          </div>
        </section>
        <section className="mt-10">
          <h2 className="text-2xl font-semibold tracking-tight">
            Catatanmu tetap pribadi.
          </h2>
          <p className="mt-4 text-sm leading-7 text-muted">
            Masuk dengan akun Google untuk mengakses anggaran dan riwayat
            milikmu. Setiap nominal dicatat dalam rupiah, sehingga kamu bisa
            melihat rencana dan pemakaian dana dengan jelas.
          </p>
          <AppLink
            href="/masuk"
            className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-accent"
          >
            Masuk ke Jatahin <Icon name="arrow" className="h-4 w-4" />
          </AppLink>
        </section>
      </main>
      <footer className="safe-bottom border-t border-line/10 pt-5 text-xs leading-6 text-muted">
        Jatahin — ruang untuk hidup, sampai gajian berikutnya.
      </footer>
    </div>
  );
}
