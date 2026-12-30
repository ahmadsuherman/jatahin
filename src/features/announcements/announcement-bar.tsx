"use client";
import { useId, useState, type CSSProperties } from "react";
import { Icon } from "@/components/ui/icon";
import { announcementCookie, type AnnouncementItem } from "@/domain/announcements";

/** Disimpan sebagai cookie agar server tidak lagi mengirim pengumuman yang sudah ditutup. */
function remember(items: readonly AnnouncementItem[]) {
  const saved = document.cookie.split("; ").find((entry) => entry.startsWith(`${announcementCookie}=`))?.split("=")[1] ?? "";
  const ids = [...new Set([...saved.split(".").filter(Boolean), ...items.map((item) => item.key)])].slice(-20);
  document.cookie = `${announcementCookie}=${ids.join(".")}; path=/; max-age=${90 * 86_400}; samesite=lax`;
}

export function AnnouncementBar({ items, preview = false }: { items: readonly AnnouncementItem[]; preview?: boolean }) {
  const [open, setOpen] = useState(false);
  const [closed, setClosed] = useState(false);
  const id = useId();
  if (closed || !items.length) return null;
  const urgent = items.some((item) => item.urgent);
  const length = items.reduce((total, item) => total + item.text.length, 0);
  const run = (copy: boolean) => (
    <span aria-hidden={copy || undefined} className="marquee-copy">
      {items.map((item) => <span key={item.key}>{item.text}</span>)}
    </span>
  );
  return (
    <section aria-label={preview ? "Pratinjau pengumuman" : "Pengumuman"} data-nosnippet="" className={preview ? "" : "mb-5"}>
      <div className="flex items-stretch gap-2">
        <button type="button" aria-expanded={open} aria-controls={open ? id : undefined} onClick={() => setOpen(!open)}
          className={`secondary min-w-0 flex-1 !justify-start !gap-2.5 !px-2.5 !py-1.5 text-xs ${urgent ? "coffee-key" : ""}`}>
          <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${urgent ? "bg-amber/20" : "bg-accent/15 text-accent"}`}>
            <Icon name={urgent ? "alert" : "megaphone"} className="h-4 w-4" />
          </span>
          {open
            ? <span className="flex-1 text-left font-semibold">Pengumuman</span>
            : (
              <span className="marquee flex-1 text-ink" style={{ "--marquee-time": `${Math.max(12, Math.round(length * 0.16))}s` } as CSSProperties}>
                <span className="marquee-track">{run(false)}{run(true)}</span>
              </span>
            )}
          <Icon name="down" className={`h-4 w-4 shrink-0 transition-transform ${open ? "rotate-180" : ""}`} />
        </button>
        {!preview && <button type="button" aria-label="Tutup pengumuman" className="secondary w-11 shrink-0 !p-0"
          onClick={() => { remember(items); setClosed(true); }}>
          <Icon name="close" className="h-4 w-4" />
        </button>}
      </div>
      {open && (
        <ul id={id} className="glass mt-3 divide-y divide-line/10 px-4">
          {items.map((item) => <li key={item.key} className="py-3 text-sm leading-6">{item.text}</li>)}
        </ul>
      )}
    </section>
  );
}
