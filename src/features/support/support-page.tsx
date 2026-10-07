import { KikiMark } from "@/components/brand/kiki-mark";
import { Icon } from "@/components/ui/icon";
import { SupportQris } from "./support-qris";

export function SupportPage() {
  return (
    <div className="space-y-8">
      <header>
        <div className="mb-5 flex items-center gap-3">
          <span className="relative">
            <KikiMark className="h-14 w-14" />
            <span className="absolute -bottom-1 -right-2 rounded-full border border-amber/20 bg-canvas p-1.5 text-amber">
              <Icon name="coffee" className="h-4 w-4" />
            </span>
          </span>
          <p className="eyebrow !text-[10px]">Dukungan kecil, semangat baru</p>
        </div>
        <h1 className="page-title">Traktir kopi untuk Jatahin.</h1>
        <p className="mt-4 text-sm leading-6 text-muted">
          Merasa terbantu mengatur jatah? Dukunganmu membantu Jatahin terus dirawat dan dikembangkan.
        </p>
        <p className="mt-2 text-sm leading-6 text-muted">Sukarela, dengan nominal yang nyaman buatmu.</p>
      </header>
      <SupportQris />
      <section aria-labelledby="support-how-title" className="rounded-panel border border-line/10 bg-surface/40 p-5">
        <h2 id="support-how-title" className="section-title">Pakai satu ponsel? Bisa.</h2>
        <ol className="mt-4 list-decimal space-y-3 pl-5 text-sm leading-6 text-muted marker:font-semibold marker:text-accent">
          <li>Unduh gambar QRIS di atas dan simpan ke galeri.</li>
          <li>Buka menu QRIS di aplikasi pembayaranmu. Pilih gambar dari galeri jika fitur itu tersedia.</li>
          <li>Periksa nama penerima dan isi nominal pilihanmu, lalu selesaikan pembayaran di aplikasi tersebut.</li>
        </ol>
        <p className="mt-4 text-xs leading-5 text-muted">Menggunakan perangkat lain? Pindai QRIS langsung dari layar ini.</p>
        <a href="https://gopay.co.id/blog/fitur-qris-upload-gopay" target="_blank" rel="noopener noreferrer" className="mt-4 inline-block text-sm text-accent underline underline-offset-4">
          Panduan memilih QRIS dari galeri di GoPay
        </a>
      </section>
      <p className="text-sm leading-6 text-muted">
        Bukti pembayaran tersedia di aplikasi pembayaranmu. Terima kasih sudah mendukung Jatahin.
      </p>
    </div>
  );
}
