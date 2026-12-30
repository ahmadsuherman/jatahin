import type { ReactNode } from "react";
import AppLink from "@/components/ui/app-link";
import { Icon } from "@/components/ui/icon";
import { PageIntro } from "./public-ui";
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

const numbered = (title: string) => /^(\d+)\.\s+(.+)$/.exec(title);
const sectionId = (title: string) => title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

export function PublicDocumentView({ document, children }: { document: PublicDocument; children?: ReactNode }) {
  return (
    <article className="space-y-6 text-sm leading-7 text-muted">
      <PageIntro eyebrow={document.eyebrow} title={document.title} note={document.updated && `Terakhir diperbarui: ${document.updated}`}>
        {document.intro.map((text) => <p key={text}><InlineText text={text} /></p>)}
      </PageIntro>
      {children}
      {document.sections.length > 4 && (
        <details className="fold">
          <summary>
            <span className="flex items-center gap-3 text-ink"><Icon name="list" className="h-5 w-5 text-accent" />Daftar isi</span>
            <Icon name="down" className="fold-mark" />
          </summary>
          <nav aria-label="Daftar isi" className="px-2 pb-2">
            {document.sections.map(({ title }) => (
              <a key={title} href={`#${sectionId(title)}`} className="row-press flex min-h-11 items-center px-2 font-medium leading-6 text-ink">{title}</a>
            ))}
          </nav>
        </details>
      )}
      {document.sections.map((section) => {
        const parts = numbered(section.title);
        return (
          <section key={section.title} id={sectionId(section.title)} className="glass scroll-mt-6 p-5">
            <h2 className="section-title flex items-start gap-3 leading-7 text-ink">
              {parts && <span className="step-number">{parts[1]}<span className="sr-only">.</span></span>}
              <span className="min-w-0">{parts?.[2] ?? section.title}</span>
            </h2>
            {section.blocks.map((block, index) => <Block key={index} block={block} />)}
          </section>
        );
      })}
    </article>
  );
}
