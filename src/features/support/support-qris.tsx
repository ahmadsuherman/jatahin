import Image from "next/image";
import { Icon } from "@/components/ui/icon";

const qrisPath = "/images/support/qris-jatahin.jpeg";

export function SupportQris() {
  return (
    <section aria-labelledby="support-qris-title" className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 id="support-qris-title" className="section-title">Traktir lewat QRIS</h2>
        <span className="rounded-full border border-amber/20 bg-amber/10 px-3 py-1 text-xs font-medium text-amber">Nominal bebas</span>
      </div>
      <figure>
        <a href={qrisPath} target="_blank" rel="noopener noreferrer" aria-label="Buka QRIS Jatahin dalam ukuran asli" className="block rounded-2xl focus-visible:outline-accent">
          <Image
            src={qrisPath}
            alt="QRIS dukungan Jatahin, GoPay Merchant PEMUDA FREELANCE, DIGITAL & KREATIF"
            width={1129}
            height={1600}
            unoptimized
            priority
            className="h-auto w-full rounded-2xl border border-line/10"
          />
        </a>
        <figcaption className="mt-3 rounded-2xl border border-line/10 bg-surface/40 px-4 py-3">
          <span className="block text-xs text-muted">Nama penerima di aplikasi pembayaran</span>
          <span className="mt-1 block break-words text-sm font-semibold">PEMUDA FREELANCE, DIGITAL & KREATIF</span>
        </figcaption>
      </figure>
      <div className="grid gap-3">
        <a href={qrisPath} download="QRIS-Jatahin.jpeg" className="primary w-full">
          <Icon name="download" className="h-4 w-4" />
          Unduh gambar QRIS
        </a>
        <a href={qrisPath} target="_blank" rel="noopener noreferrer" className="secondary w-full text-ink">
          Buka ukuran asli
          <Icon name="arrow" className="h-4 w-4" />
        </a>
      </div>
      <p className="text-xs leading-5 text-muted">
        Jika gambar terbuka saat diunduh, tekan lama gambar lalu pilih simpan ke foto atau galeri.
      </p>
    </section>
  );
}
