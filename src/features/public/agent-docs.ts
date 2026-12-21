import { siteDescription } from "@/lib/seo";
import { aboutIntro, aboutSections } from "./about-page-content";
import { previews } from "./app-preview-content";
import { faqQuestions } from "./budget-faq-content";
import { calculations, safeDailyFormula, safeDailyNotes, safeDailySummary } from "./budget-formulas-content";
import { guideSteps } from "./budget-guide-content";
import { contactDocument, contactEmail } from "./content/contact";
import { documentToMarkdown } from "./content/document";
import { privacyDocument } from "./content/privacy";
import { termsDocument } from "./content/terms";
import { markdownUrl, publicPages, type MarkdownPath } from "./public-pages";

export { isMarkdownPath, markdownUrl, pathFromMarkdown, publicPages, type MarkdownPath } from "./public-pages";

const link = (text: string, path: string, origin: URL) => `[${text}](${new URL(path, origin).href})`;

function homeMarkdown(origin: URL) {
  return [
    "# Jatahin — Atur jatah hari ini, lebih tenang besok",
    "",
    siteDescription,
    "",
    "Jatahin adalah aplikasi web berbahasa Indonesia untuk mengatur jatah harian. Masuk dengan Google. Tidak terhubung ke rekening bank, dan semua nominal dicatat manual dalam rupiah. Gratis dipakai.",
    "",
    "## Cara kerja",
    "",
    ...previews.map((item, index) => `${index + 1}. **${item.title}.** ${item.description}`),
    "",
    "## Pelajari lebih lanjut",
    "",
    `- ${link("Tentang Jatahin", "/tentang", origin)}`,
    `- ${link("Cara pakai Jatahin", "/cara-pakai", origin)}`,
    `- ${link("Kontak", "/kontak", origin)}`,
    `- ${link("Mulai mengatur jatah", "/masuk", origin)}`,
    "",
  ].join("\n");
}

function aboutMarkdown(origin: URL) {
  const section = ({ title, paragraphs }: { title: string; paragraphs: readonly string[] }) =>
    [`## ${title}`, "", ...paragraphs.flatMap((text) => [text, ""])];
  return [
    "# Tentang Jatahin",
    "",
    aboutIntro,
    "",
    ...section(aboutSections.periode),
    ...section(aboutSections.tabungan),
    ...section(aboutSections.kiki),
    "## Cara Jatahin menghitung",
    "",
    ...calculations.flatMap((item) => [`### ${item.title}`, "", `\`${item.formula}\``, "", item.explanation, ""]),
    "### Jatah aman per hari",
    "",
    `\`${safeDailyFormula}\``,
    "",
    safeDailySummary,
    "",
    ...safeDailyNotes.map((note) => `- ${note}`),
    "",
    ...section(aboutSections.catatan),
    link("Kebijakan Privasi", "/kebijakan-privasi", origin),
    "",
  ].join("\n");
}

function guideMarkdown(origin: URL) {
  return [
    "# Cara pakai Jatahin",
    "",
    "Mulai dari dana yang tersedia, lalu susun pengeluaran yang biasa kamu jalani. Semua nominal menggunakan rupiah dan dicatat secara manual.",
    "",
    ...guideSteps.flatMap((step, index) => [`## Langkah ${index + 1}: ${step.title}`, "", step.text, ""]),
    "## Pertanyaan yang sering muncul",
    "",
    ...faqQuestions.flatMap((item) => [`### ${item.question}`, "", item.answer, ""]),
    link("Mulai mengatur jatah", "/masuk", origin),
    "",
  ].join("\n");
}

export function pageMarkdown(path: MarkdownPath, origin: URL) {
  switch (path) {
    case "/": return homeMarkdown(origin);
    case "/tentang": return aboutMarkdown(origin);
    case "/cara-pakai": return guideMarkdown(origin);
    case "/kontak": return documentToMarkdown(contactDocument, origin);
    case "/kebijakan-privasi": return documentToMarkdown(privacyDocument, origin);
    case "/syarat-ketentuan": return documentToMarkdown(termsDocument, origin);
  }
}

export function llmsTxt(origin: URL) {
  const pages = publicPages.map((page) =>
    `- [${page.title}](${page.markdown ? markdownUrl(page.path, origin) : new URL(page.path, origin).href}): ${page.summary}`);
  return [
    "# Jatahin",
    "",
    `> ${siteDescription}`,
    "",
    "Jatahin adalah aplikasi web berbahasa Indonesia untuk mengatur jatah harian dari uang saku, penghasilan, atau uang yang disisihkan. Pengguna membuat periode jatah, menyusun pengeluaran rutin per hari atau per tanggal tiap bulan, menabung untuk target, lalu mencentang pembayaran. Jatahin menghitung jatah aman per hari dari catatan tersebut.",
    "",
    "Catatan penting:",
    "",
    "- Semua nominal dicatat manual dalam rupiah. Jatahin tidak terhubung ke rekening bank dan tidak memindahkan uang.",
    "- Login memakai akun Google. Catatan anggaran bersifat pribadi dan tidak ditampilkan di halaman publik.",
    "- Jatahin gratis dipakai; dukungan lewat Traktir kopi bersifat sukarela.",
    `- Kontak: ${contactEmail}`,
    "",
    "## Halaman",
    "",
    ...pages,
    "",
    "## Opsional",
    "",
    `- [Masuk ke Jatahin](${new URL("/masuk", origin).href}): Halaman login dengan Google.`,
    "",
  ].join("\n");
}
