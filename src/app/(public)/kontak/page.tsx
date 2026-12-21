import { PublicDocumentView } from "@/features/public/public-document";
import { contactDocument } from "@/features/public/content/contact";
import { publicPageMetadata } from "@/lib/seo";

export const dynamic = "force-dynamic";
export const metadata = publicPageMetadata(
  "/kontak",
  "Kontak Jatahin — Hubungi Pengelola Jatahin",
  "Hubungi Pengelola Jatahin melalui email contact@jatahin.com atau formulir Kirim masukan untuk pertanyaan, kendala, saran, dan permintaan terkait data akun.",
);

export default function ContactPage() {
  return <PublicDocumentView document={contactDocument} />;
}
