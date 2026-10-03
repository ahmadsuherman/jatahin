"use client";
export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <main id="main-content" className="mx-auto max-w-lg px-6 py-24">
      <div className="glass p-8">
        <h1 className="page-title">Belum bisa memuat catatan.</h1>
        <p className="my-5 leading-relaxed text-muted">
          Ada kendala sementara. Catatan yang sudah tersimpan tetap ada.
        </p>
        <button className="primary" onClick={reset}>
          Coba lagi
        </button>
      </div>
    </main>
  );
}
