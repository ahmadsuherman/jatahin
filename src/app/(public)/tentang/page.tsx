import { AboutPage } from "@/features/public/about-page";
import { publicPageMetadata } from "@/lib/seo";

export const dynamic = "force-dynamic";
export const metadata = publicPageMetadata(
  "/tentang",
  "Tentang Jatahin — Kenali periode jatah dan perhitungannya",
  "Kenali Jatahin, aplikasi jatah harian untuk berbagai kebutuhan. Pelajari periode jatah, pengeluaran rutin, target tabungan, rumus saldo tersisa, dan cara menghitung jatah aman per hari.",
);

export default function About() {
  return <AboutPage />;
}
