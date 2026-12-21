import { PublicDocumentView } from "@/features/public/public-document";
import { termsDocument } from "@/features/public/content/terms";
import { publicPageMetadata } from "@/lib/seo";

export const dynamic = "force-dynamic";
export const metadata = publicPageMetadata(
  "/syarat-ketentuan",
  "Syarat dan Ketentuan Jatahin — Aturan memakai aplikasi",
  "Baca syarat dan ketentuan memakai Jatahin: akun Google, penggunaan yang wajar, kepemilikan catatan, dukungan sukarela, ketersediaan layanan, dan batasan tanggung jawab.",
);

export default function TermsPage() {
  return <PublicDocumentView document={termsDocument} />;
}
