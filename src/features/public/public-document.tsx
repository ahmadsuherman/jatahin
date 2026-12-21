import type { ReactNode } from "react";
import AppLink from "@/components/ui/app-link";
import { parseInline, type DocBlock, type PublicDocument } from "./content/document";

const linkClass = "text-accent underline underline-offset-4";

function Anchor({ href, className, children }: { href: string; className: string; children: ReactNode }) {
  return href.startsWith("/")
    ? <AppLink href={href} className={className}>{children}</AppLink>
    : <a href={href} className={className}>{children}</a>;
}

export function InlineText({ text }: { text: string }) {
  return parseInline(text).map((part, index) =>
    part.type === "text" ? part.text
    : part.type === "strong" ? <strong key={index} className="text-ink">{part.text}</strong>
    : <Anchor key={index} href={part.href} className={linkClass}>{part.text}</Anchor>,
  );
}

function Block({ block }: { block: DocBlock }) {
  if (block.type === "p") return <p className="mt-3"><InlineText text={block.text} /></p>;
  if (block.type === "list") {
    return (
      <ul className="mt-3 list-disc space-y-3 pl-5">
        {block.items.map((item) => <li key={item}><InlineText text={item} /></li>)}
      </ul>
    );
  }
  return block.button
    ? <Anchor href={block.href} className="secondary mt-4">{block.text}</Anchor>
    : <Anchor href={block.href} className={`mt-3 inline-block ${linkClass}`}>{block.text}</Anchor>;
}

export function PublicDocumentView({ document }: { document: PublicDocument }) {
  return (
    <article className="space-y-8 text-sm leading-7 text-muted">
      <header>
        <p className="eyebrow">{document.eyebrow}</p>
        <h1 className="page-title mt-4 text-ink">{document.title}</h1>
        {document.updated && <p className="mt-3 text-xs">Terakhir diperbarui: {document.updated}</p>}
        {document.intro.map((text) => <p key={text} className="mt-5"><InlineText text={text} /></p>)}
      </header>
      {document.sections.map((section) => (
        <section key={section.title}>
          <h2 className="section-title text-ink">{section.title}</h2>
          {section.blocks.map((block, index) => <Block key={index} block={block} />)}
        </section>
      ))}
    </article>
  );
}
