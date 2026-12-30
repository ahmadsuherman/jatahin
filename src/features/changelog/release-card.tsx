import type { ReleaseEntry } from "@/domain/app-release";
import { Icon } from "@/components/ui/icon";
import { ReleaseNotes } from "./release-notes";

function ReleaseHeading({ release, current, date }: { release: ReleaseEntry; current: boolean; date: string | null }) {
  return (
    <>
      <span className="flex flex-wrap items-center gap-2">
        <span data-release-tag className="break-all font-semibold tabular-nums text-accent">{release.tag}</span>
        {current && <span className="rounded-full bg-accent/10 px-2.5 py-1 text-[0.625rem] font-semibold text-accent">Versi terpasang</span>}
        {date && <time dateTime={release.publishedAt!} className="text-xs text-muted">· {date}</time>}
      </span>
      <span id={`release-${release.tag}`} className="mt-1.5 block break-words font-semibold tracking-tight">{release.title}</span>
    </>
  );
}

// Paragraf pembuka catatan rilis tampil langsung; sisanya bisa dibuka.
function splitNotes(notes: string) {
  const blocks = notes.replace(/\r\n/g, "\n").trim().split(/\n\s*\n/);
  const first = blocks[0]?.trim() ?? "";
  if (blocks.length < 2 || /^(#{1,6}\s|[-*+]\s|\d+\.\s)/.test(first)) return { intro: null, rest: notes };
  return { intro: first, rest: blocks.slice(1).join("\n\n") };
}

// Versi terbaru menampilkan ringkasannya; versi lama dilipat agar halaman tetap ringkas.
export function ReleaseCard({ release, current, expanded }: { release: ReleaseEntry; current: boolean; expanded: boolean }) {
  const date = release.publishedAt ? new Intl.DateTimeFormat("id-ID", {
    day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Jakarta",
  }).format(new Date(release.publishedAt)) : null;
  const parts = release.notes ? splitNotes(release.notes) : null;
  const notes = release.notes
    ? <ReleaseNotes notes={release.notes} />
    : <p className="text-sm leading-7 text-muted">Catatan pembaruan untuk versi ini belum tersedia.</p>;
  return (
    <article className={`relative border-l border-line/15 pl-6 ${expanded ? "pb-7" : "pb-3"} last:pb-0`} aria-labelledby={`release-${release.tag}`}>
      <span aria-hidden="true" className={`absolute -left-[5px] top-2 h-2.5 w-2.5 rounded-full ${current ? "bg-accent" : "bg-line/40"}`} />
      {expanded ? (
        <>
          <h2 className="text-lg"><ReleaseHeading release={release} current={current} date={date} /></h2>
          {parts?.intro ? (
            <>
              <p className="mt-3 text-sm leading-7 text-muted">{parts.intro}</p>
              <details className="group mt-3">
                <summary className="inline-flex min-h-11 cursor-pointer list-none items-center gap-1 text-sm font-medium text-accent [&::-webkit-details-marker]:hidden">
                  <span className="group-open:hidden">Lihat semua perubahan</span>
                  <span className="hidden group-open:inline">Sembunyikan rincian</span>
                  <Icon name="down" className="h-4 w-4 transition-transform group-open:rotate-180" />
                </summary>
                <div className="mt-2"><ReleaseNotes notes={parts.rest} /></div>
              </details>
            </>
          ) : (
            <div className="mt-3">{notes}</div>
          )}
        </>
      ) : (
        <details className="group">
          <summary className="flex cursor-pointer list-none items-start justify-between gap-3 row-press -mx-2 px-2 py-2 text-sm [&::-webkit-details-marker]:hidden">
            <h2 className="min-w-0"><ReleaseHeading release={release} current={current} date={date} /></h2>
            <Icon name="down" className="mt-0.5 h-4 w-4 shrink-0 text-muted transition-transform group-open:rotate-180" />
          </summary>
          <div className="mt-3 pb-4">{notes}</div>
        </details>
      )}
    </article>
  );
}
