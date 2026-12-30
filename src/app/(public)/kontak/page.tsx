import { PublicDocumentView } from "@/features/public/public-document";
import { contactDocument, contactEmail } from "@/features/public/content/contact";
import { LinkTile } from "@/features/public/public-ui";
import { publicPageMetadata } from "@/lib/seo";

export const dynamic = "force-dynamic";
export const metadata = publicPageMetadata(
  "/kontak",
  "Kontak Jatahin — Hubungi Pengelola Jatahin",
  "Hubungi Pengelola Jatahin melalui email contact@jatahin.com atau formulir Kirim masukan untuk pertanyaan, kendala, saran, dan permintaan terkait data akun.",
);

export default function ContactPage() {
  return (
    <PublicDocumentView document={contactDocument}>
      <nav aria-label="Pilihan kontak" className="space-y-3">
        <LinkTile href={`mailto:${contactEmail}`} icon="chat" label="Kirim email" note={contactEmail} />
        <LinkTile href="/cara-pakai#pertanyaan-umum" icon="help" tone="amber" label="Pertanyaan umum" note="Mungkin jawabannya sudah ada" />
      </nav>
    </PublicDocumentView>
  );
}
