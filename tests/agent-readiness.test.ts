import { test } from "node:test";
import assert from "node:assert/strict";
import { prefersMarkdown } from "../src/domain/content-negotiation";
import { documentToMarkdown, parseInline } from "../src/features/public/content/document";
import { contactDocument, contactEmail } from "../src/features/public/content/contact";
import { privacyDocument } from "../src/features/public/content/privacy";
import { termsDocument } from "../src/features/public/content/terms";
import { isMarkdownPath, markdownUrl, pathFromMarkdown, publicPages } from "../src/features/public/public-pages";
import { robotsTxt } from "../src/lib/robots";

const origin = new URL("https://jatahin.example");

test("Markdown hanya dikirim jika agen memintanya, bukan untuk browser biasa", () => {
  assert.equal(prefersMarkdown("text/markdown"), true);
  assert.equal(prefersMarkdown("text/markdown, text/html;q=0.9"), true);
  assert.equal(prefersMarkdown("text/x-markdown;q=0.8, text/html;q=0.8"), true);
  assert.equal(prefersMarkdown("text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8"), false);
  assert.equal(prefersMarkdown("text/html, text/markdown;q=0.5"), false);
  assert.equal(prefersMarkdown("text/markdown;q=0"), false);
  assert.equal(prefersMarkdown("*/*"), false);
  assert.equal(prefersMarkdown(""), false);
  assert.equal(prefersMarkdown(null), false);
});

test("alamat .md dipetakan ke halaman publik yang punya versi Markdown saja", () => {
  assert.equal(pathFromMarkdown("/index.md"), "/");
  assert.equal(pathFromMarkdown("/tentang.md"), "/tentang");
  assert.equal(pathFromMarkdown("/syarat-ketentuan.md"), "/syarat-ketentuan");
  assert.equal(pathFromMarkdown("/beranda.md"), null);
  assert.equal(pathFromMarkdown("/changelog.md"), null);
  assert.equal(pathFromMarkdown("/tentang"), null);
  assert.equal(isMarkdownPath("/kontak"), true);
  assert.equal(isMarkdownPath("/profil"), false);
  assert.equal(markdownUrl("/", origin), "https://jatahin.example/index.md");
  assert.equal(markdownUrl("/kontak", origin), "https://jatahin.example/kontak.md");
  for (const page of publicPages) if (page.updated) assert.match(page.updated, /^\d{4}-\d{2}-\d{2}$/);
});

test("teks inline mendukung tebal dan tautan", () => {
  assert.deepEqual(parseInline("**Data:** lihat [Kontak](/kontak)."), [
    { type: "strong", text: "Data:" },
    { type: "text", text: " lihat " },
    { type: "link", text: "Kontak", href: "/kontak" },
    { type: "text", text: "." },
  ]);
  assert.deepEqual(parseInline("biasa"), [{ type: "text", text: "biasa" }]);
});

test("dokumen publik menjadi Markdown dengan tautan absolut dan email terbaca mesin", () => {
  const contact = documentToMarkdown(contactDocument, origin);
  assert.match(contact, /^# Kontak Jatahin\n/);
  assert.ok(contact.includes(`[${contactEmail}](mailto:${contactEmail})`));
  assert.ok(contact.includes("[Buka formulir masukan](https://jatahin.example/profil/masukan)"));
  const privacy = documentToMarkdown(privacyDocument, origin);
  assert.match(privacy, /Terakhir diperbarui: 21 Desember 2026/);
  assert.match(privacy, /^- \*\*Data akun:\*\*/m);
  assert.ok(privacy.includes(`mailto:${contactEmail}`));
  const terms = documentToMarkdown(termsDocument, origin);
  assert.match(terms, /^## 11\. Kontak$/m);
  assert.ok(terms.includes("[Kebijakan Privasi](https://jatahin.example/kebijakan-privasi)"));
  for (const doc of [contactDocument, privacyDocument, termsDocument])
    assert.doesNotMatch(documentToMarkdown(doc, origin), /\*\*\*|\]\(\/|\n{3,}/);
});

test("robots.txt menyatakan Content-Signal dan sitemap hanya di situs publik", () => {
  const live = robotsTxt(true, origin);
  assert.match(live, /^User-agent: \*\nContent-Signal: search=yes, ai-input=yes, ai-train=no\n/);
  assert.match(live, /Disallow: \/api\//);
  assert.match(live, /Sitemap: https:\/\/jatahin.example\/sitemap.xml/);
  assert.doesNotMatch(robotsTxt(false, origin), /Sitemap:/);
});
