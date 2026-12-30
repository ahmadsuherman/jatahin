import { BudgetGuide } from "@/features/public/budget-guide";
import { BudgetFaq } from "@/features/public/budget-faq";
import { PageIntro, StartCard } from "@/features/public/public-ui";
import { publicPageMetadata } from "@/lib/seo";
import { JsonLd, faqGraph } from "@/features/public/site-structured-data";

export const dynamic = "force-dynamic";
export const metadata = publicPageMetadata(
  "/cara-pakai",
  "Cara pakai Jatahin — Atur jatah sesuai kebutuhanmu",
  "Panduan Jatahin: buat periode jatah sesuai kebutuhanmu, tambahkan pengeluaran rutin, nabung untuk target, catat pembayaran dan pengeluaran tambahan, lalu pahami jatah aman per hari.",
);

export default function GuidePage() {
  return (
    <>
      <JsonLd data={faqGraph()} />
      <div className="space-y-12">
        <PageIntro eyebrow="Pelan-pelan, bersama Kiki" title="Cara pakai Jatahin">
          <p>
            Mulai dari dana yang tersedia, lalu susun pengeluaran yang biasa kamu
            jalani. Semua nominal menggunakan rupiah dan dicatat secara manual.
          </p>
        </PageIntro>
        <BudgetGuide />
        <BudgetFaq />
        <StartCard>Setelah masuk, tutorial interaktif bisa dibuka lewat tombol Panduan Kiki di Pengaturan.</StartCard>
      </div>
    </>
  );
}
