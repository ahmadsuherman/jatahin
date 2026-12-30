import { PageIntro } from "@/features/public/public-ui";
import { SupportQris } from "./support-qris";

const steps = [
  "Unduh gambar QRIS di atas dan simpan ke galeri.",
  "Buka menu QRIS di aplikasi pembayaranmu. Pilih gambar dari galeri jika fitur itu tersedia.",
  "Periksa nama penerima dan isi nominal pilihanmu, lalu selesaikan pembayaran di aplikasi tersebut.",
];

export function SupportPage() {
  return (
    <div className="space-y-8">
      <PageIntro eyebrow="Dukungan kecil, semangat baru" title="Traktir kopi untuk Jatahin.">
        <p>Dukunganmu membantu Jatahin terus dirawat dan dikembangkan.</p>
        <p>Sukarela, dengan nominal yang nyaman buatmu.</p>
      </PageIntro>
      <SupportQris />
      <section aria-labelledby="support-how-title" className="glass p-5">
        <h2 id="support-how-title" className="section-title">Pakai satu ponsel? Bisa.</h2>
        <ol className="mt-4 space-y-4 text-sm leading-6 text-muted">
          {steps.map((step, index) => (
            <li key={step} className="flex items-start gap-3"><span aria-hidden="true" className="step-number">{index + 1}</span>{step}</li>
          ))}
        </ol>
        <p className="mt-4 text-xs leading-5 text-muted">Menggunakan perangkat lain? Pindai QRIS langsung dari layar ini.</p>
        <a href="https://gopay.co.id/blog/fitur-qris-upload-gopay" target="_blank" rel="noopener noreferrer" className="secondary mt-4 w-full text-center">
          Panduan memilih QRIS dari galeri di GoPay
        </a>
      </section>
      <p className="text-sm leading-6 text-muted">
        Bukti pembayaran tersedia di aplikasi pembayaranmu. Terima kasih sudah mendukung Jatahin.
      </p>
    </div>
  );
}
