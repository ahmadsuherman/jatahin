"use client";
import Form from "next/form";
import { useState } from "react";
import { pageWindow } from "@/domain/page-window";
import Link from "./app-link";
import { Icon } from "./icon";

/** Nomor halaman dalam satu pil, dengan kolom untuk langsung lompat. Nomornya dikirim sebagai `hal`. */
export function Pagination({ page, pages, path, params }: {
  page: number; pages: number; path: string; params: Record<string, string | undefined>;
}) {
  const [target, setTarget] = useState("");
  if (pages <= 1) return null;
  const kept = Object.entries(params).filter((entry): entry is [string, string] => Boolean(entry[1]));
  const href = (to: number) => {
    const query = new URLSearchParams([...kept, ...(to > 1 ? [["hal", String(to)]] : [])]);
    return `${path}${query.size ? `?${query}` : ""}`;
  };
  const number = Number(target);
  const valid = /^\d+$/.test(target) && number >= 1 && number <= pages && number !== page;
  const step = (to: number, label: string, icon: "back" | "chevron") => to < 1 || to > pages
    ? <span aria-hidden="true" className="page-key opacity-30"><Icon name={icon} className="h-4 w-4" /></span>
    : <Link href={href(to)} aria-label={label} className="page-key"><Icon name={icon} className="h-4 w-4" /></Link>;
  return (
    <nav aria-label="Halaman" className="glass mt-5 space-y-2 p-3">
      <div className="flex items-center justify-center">
        {step(page - 1, "Halaman sebelumnya", "back")}
        {pageWindow(page, pages).map((item, index) => item === "…"
          ? <span key={`jeda-${index}`} aria-hidden="true" className="page-key text-muted">…</span>
          : item === page
            ? <span key={item} aria-current="page" aria-label={`Halaman ${item}`} className="page-key">{item}</span>
            : <Link key={item} href={href(item)} aria-label={`Halaman ${item}`} className="page-key">{item}</Link>)}
        {step(page + 1, "Halaman berikutnya", "chevron")}
      </div>
      {pages > 5 && (
        <Form action={path} className="flex items-center justify-center gap-2.5 border-t border-line/10 pb-1 pt-3">
          {kept.map(([name, value]) => <input key={name} type="hidden" name={name} value={value} />)}
          <label htmlFor="lompat-halaman" className="text-sm text-muted">Ke halaman</label>
          <input id="lompat-halaman" name="hal" type="number" inputMode="numeric" min={1} max={pages} required placeholder={String(page)}
            value={target} onChange={(event) => setTarget(event.target.value)} className="page-input" />
          <button disabled={!valid} className="primary !min-h-11 !gap-1 !rounded-xl !px-4 !py-2">Buka<Icon name="chevron" className="h-4 w-4" /></button>
        </Form>
      )}
    </nav>
  );
}
