import { PublicDocumentView } from "@/features/public/public-document";
import { privacyDocument } from "@/features/public/content/privacy";
import { publicPageMetadata } from "@/lib/seo";

export const dynamic = "force-dynamic";
export const metadata = publicPageMetadata(
  "/kebijakan-privasi",
  "Kebijakan Privasi Jatahin — Penggunaan data akun dan anggaran",
  "Ketahui data yang digunakan Jatahin untuk login Google, catatan anggaran dan masukan, serta cara meminta akses, koreksi atau penghapusan data.",
);

export default function PrivacyPage() {
  return <PublicDocumentView document={privacyDocument} />;
}
