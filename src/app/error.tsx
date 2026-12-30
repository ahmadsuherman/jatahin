"use client";
import { KikiMotionArtwork } from "@/components/mascot/kiki-motion-artwork";

export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <main id="main-content" className="flex min-h-dvh flex-col items-center justify-center px-5 py-16 text-center">
      <KikiMotionArtwork pose="worried" className="h-40 w-40" />
      <h1 className="page-title mt-6">Belum bisa memuat catatan.</h1>
      <p className="mt-3 max-w-xs text-sm leading-6 text-muted">
        Ada kendala sementara. Catatan yang sudah tersimpan tetap ada.
      </p>
      <button className="primary mt-7 w-full" onClick={reset}>Coba lagi</button>
    </main>
  );
}
