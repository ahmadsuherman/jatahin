/**
 * Dokumen publik yang dirender sebagai HTML dan Markdown dari sumber yang sama.
 * Teks inline hanya mendukung **tebal** dan [tautan](/path).
 */
export type DocBlock =
  | { type: "p"; text: string }
  | { type: "list"; items: string[] }
  | { type: "link"; text: string; href: string; button?: boolean };

export type DocSection = { title: string; blocks: DocBlock[] };

export type PublicDocument = {
  path: string;
  eyebrow: string;
  title: string;
  updated?: string;
  intro: string[];
  sections: DocSection[];
};

export const p = (text: string): DocBlock => ({ type: "p", text });
export const list = (...items: string[]): DocBlock => ({ type: "list", items });
export const link = (text: string, href: string, button = false): DocBlock => ({ type: "link", text, href, button });

export type InlinePart =
  | { type: "text"; text: string }
  | { type: "strong"; text: string }
  | { type: "link"; text: string; href: string };

const inlinePattern = /\*\*(.+?)\*\*|\[([^\]]+)\]\(([^)\s]+)\)/g;

export function parseInline(text: string): InlinePart[] {
  const parts: InlinePart[] = [];
  let last = 0;
  for (const match of text.matchAll(inlinePattern)) {
    if (match.index > last) parts.push({ type: "text", text: text.slice(last, match.index) });
    parts.push(match[1] !== undefined
      ? { type: "strong", text: match[1] }
      : { type: "link", text: match[2], href: match[3] });
    last = match.index + match[0].length;
  }
  if (last < text.length) parts.push({ type: "text", text: text.slice(last) });
  return parts;
}

/** Tautan relatif dijadikan absolut agar tetap berguna di luar situs. */
export function inlineMarkdown(text: string, origin: URL) {
  return parseInline(text).map((part) =>
    part.type === "text" ? part.text
    : part.type === "strong" ? `**${part.text}**`
    : `[${part.text}](${new URL(part.href, origin).href})`,
  ).join("");
}

export function documentToMarkdown(doc: PublicDocument, origin: URL) {
  const lines = [`# ${doc.title}`, ""];
  if (doc.updated) lines.push(`Terakhir diperbarui: ${doc.updated}`, "");
  for (const paragraph of doc.intro) lines.push(inlineMarkdown(paragraph, origin), "");
  for (const section of doc.sections) {
    lines.push(`## ${section.title}`, "");
    for (const block of section.blocks) {
      if (block.type === "p") lines.push(inlineMarkdown(block.text, origin), "");
      else if (block.type === "list") lines.push(...block.items.map((item) => `- ${inlineMarkdown(item, origin)}`), "");
      else lines.push(`[${block.text}](${new URL(block.href, origin).href})`, "");
    }
  }
  return `${lines.join("\n").trimEnd()}\n`;
}
