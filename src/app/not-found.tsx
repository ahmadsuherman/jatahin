import Link from "@/components/ui/app-link";
import { KikiMotionArtwork } from "@/components/mascot/kiki-motion-artwork";

export default function NotFound() {
  return (
    <main id="main-content" className="flex min-h-dvh flex-col items-center justify-center px-5 py-16 text-center">
      <KikiMotionArtwork pose="waiting" className="h-40 w-40" />
      <h1 className="page-title mt-6">Halaman tidak ditemukan.</h1>
      <p className="mt-3 max-w-xs text-sm leading-6 text-muted">
        Kiki sudah mencari ke mana-mana. Halaman ini mungkin sudah dipindahkan atau tidak tersedia.
      </p>
      <Link href="/" className="primary mt-7 w-full">Kembali ke halaman utama</Link>
      <Link href="/kontak" className="secondary mt-4 w-full">Hubungi kami</Link>
    </main>
  );
}
