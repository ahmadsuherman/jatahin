import type { ReleaseEntry } from "@/domain/app-release";
import { ReleaseNotes } from "./release-notes";

export function ReleaseCard({ release, current }: { release: ReleaseEntry; current: boolean }) {
  const date = release.publishedAt ? new Intl.DateTimeFormat("id-ID", {
    day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Jakarta",
  }).format(new Date(release.publishedAt)) : null;
  return (
    <article className="relative border-l border-line/15 pb-9 pl-6 last:pb-0" aria-labelledby={`release-${release.tag}`}>
      <span aria-hidden="true" className={`absolute -left-[5px] top-2 h-2.5 w-2.5 rounded-full ${current ? "bg-accent" : "bg-line/40"}`} />
      <div className="flex flex-wrap items-center gap-2">
        <span className="break-all font-semibold tabular-nums text-accent">{release.tag}</span>
        {current && <span className="rounded-full bg-accent/10 px-2.5 py-1 text-[10px] font-semibold text-accent">Versi terpasang</span>}
      </div>
      {date && <time dateTime={release.publishedAt!} className="mt-2 block text-xs text-muted">{date}</time>}
      <h2 id={`release-${release.tag}`} className="mt-3 break-words text-lg font-semibold tracking-tight">{release.title}</h2>
      <div className="mt-3">
        {release.notes ? <ReleaseNotes notes={release.notes} /> : <p className="text-sm leading-7 text-muted">Catatan pembaruan untuk versi ini belum tersedia.</p>}
      </div>
    </article>
  );
}
