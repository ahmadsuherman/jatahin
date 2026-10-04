import Link from "@/components/ui/app-link";
export default function NotFound() {
  return (
    <main id="main-content" className="mx-auto max-w-lg px-6 py-24">
      <h1 className="page-title">Halaman tidak ditemukan.</h1>
      <p className="my-5 text-muted">
        Halaman ini mungkin sudah dipindahkan atau tidak tersedia.
      </p>
      <Link href="/" className="primary">
        Kembali ke halaman utama
      </Link>
    </main>
  );
}
