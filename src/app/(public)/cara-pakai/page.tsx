import AppLink from "@/components/ui/app-link";
import { BudgetGuide } from "@/features/public/budget-guide";
import { BudgetFaq } from "@/features/public/budget-faq";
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
      <header>
        <p className="eyebrow">Pelan-pelan, bersama Kiki</p>
        <h1 className="page-title mt-4">Cara pakai Jatahin</h1>
        <p className="mt-4 text-sm leading-7 text-muted">
          Mulai dari dana yang tersedia, lalu susun pengeluaran yang biasa kamu
          jalani. Semua nominal menggunakan rupiah dan dicatat secara manual.
        </p>
      </header>
      <BudgetGuide />
      <BudgetFaq />
      <AppLink href="/masuk" className="primary mt-8 w-full">Mulai mengatur jatah</AppLink>
      <p className="mt-4 text-sm leading-7 text-muted">
        Setelah masuk, kamu juga bisa membuka tutorial interaktif melalui
        tombol Panduan Kiki di Pengaturan.
      </p>
    </>
  );
}
