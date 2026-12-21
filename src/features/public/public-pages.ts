export const markdownPathHeader = "x-jatahin-markdown-path";
export const markdownNegotiatedHeader = "x-jatahin-markdown-negotiated";

/** Halaman publik yang punya versi Markdown, dengan tanggal isi terakhir berubah. */
export const publicPages = [
  { path: "/", title: "Jatahin", summary: "Ringkasan aplikasi dan cara kerjanya.", updated: "2026-12-21", markdown: true },
  { path: "/tentang", title: "Tentang Jatahin", summary: "Periode jatah, pengeluaran rutin, tabungan, dan rumus perhitungan.", updated: "2026-12-21", markdown: true },
  { path: "/cara-pakai", title: "Cara pakai Jatahin", summary: "Panduan langkah demi langkah dan pertanyaan yang sering muncul.", updated: "2026-12-21", markdown: true },
  { path: "/kontak", title: "Kontak", summary: "Email contact@jatahin.com dan formulir masukan.", updated: "2026-12-21", markdown: true },
  { path: "/kebijakan-privasi", title: "Kebijakan Privasi", summary: "Data yang digunakan dan cara meminta akses, koreksi, atau penghapusan.", updated: "2026-12-21", markdown: true },
  { path: "/syarat-ketentuan", title: "Syarat dan Ketentuan", summary: "Aturan memakai Jatahin.", updated: "2026-12-21", markdown: true },
  { path: "/traktir-kopi", title: "Traktir kopi", summary: "Dukungan sukarela lewat QRIS.", updated: "2026-10-08", markdown: false },
  { path: "/changelog", title: "Pembaruan Jatahin", summary: "Catatan rilis setiap versi.", updated: null, markdown: false },
] as const;

export type MarkdownPath = Extract<(typeof publicPages)[number], { markdown: true }>["path"];

/** Alamat .md untuk sebuah halaman: / menjadi /index.md. */
export function markdownUrl(path: string, origin: URL) {
  return new URL(path === "/" ? "/index.md" : `${path}.md`, origin).href;
}

/** Kebalikan markdownUrl; mengembalikan null untuk path yang tidak punya versi Markdown. */
export function pathFromMarkdown(pathname: string): MarkdownPath | null {
  if (!pathname.endsWith(".md")) return null;
  const path = pathname === "/index.md" ? "/" : pathname.slice(0, -3);
  return isMarkdownPath(path) ? path : null;
}

export function isMarkdownPath(path: string): path is MarkdownPath {
  return publicPages.some((page) => page.markdown && page.path === path);
}
