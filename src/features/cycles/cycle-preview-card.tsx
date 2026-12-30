import type { cyclePreview } from "@/domain/cycle-preview";
import { rupiah } from "@/lib/money";

export function CyclePreviewCard({ preview, deposit }: { preview: NonNullable<ReturnType<typeof cyclePreview>>; deposit: number }) {
  const short = preview.free < 0;
  const parts = [
    { label: "Pengeluaran rutin", value: preview.remainingTarget, color: "bg-hero-warm" },
    ...(preview.reserved + preview.saved !== 0 ? [{ label: "Tabungan", value: preview.reserved + preview.saved, color: "bg-mascot-stripe" }] : []),
    { label: "Bebas dipakai", value: preview.free, color: "bg-hero-ink/70" },
  ];
  return (
    <section aria-label="Perkiraan periode" className="hero-card">
      <p className="text-sm font-medium text-hero-muted">
        {preview.safePerDay === null ? "Bebas dipakai selama periode ini" : "Perkiraan jatah aman per hari"}
      </p>
      <p className={`mt-1 break-words text-[min(1.875rem,9.4vw)] font-semibold leading-tight tracking-[-.05em] tabular-nums min-[360px]:text-4xl ${short ? "text-hero-warn" : ""}`}>
        {rupiah(preview.safePerDay ?? preview.free)}
      </p>
      <div aria-hidden="true" className="mt-4 flex h-3 gap-[3px]">
        {parts.filter((part) => part.value > 0).map((part) => (
          <span key={part.label} style={{ flexGrow: part.value, flexBasis: 0 }} className={`min-w-1 rounded-[4px] transition-[flex-grow] duration-300 ${part.color}`} />
        ))}
      </div>
      <dl className="mt-4 space-y-2 text-sm">
        {parts.map((part) => (
          <div key={part.label} className="flex items-baseline justify-between gap-3">
            <dt className="flex items-center gap-2 text-hero-muted">
              <span aria-hidden="true" className={`h-2.5 w-2.5 rounded-[3px] ${part.color}`} />
              {part.label}
            </dt>
            <dd className={`font-semibold tabular-nums ${part.value < 0 ? "text-hero-warn" : ""}`}>{rupiah(part.value)}</dd>
          </div>
        ))}
      </dl>
      <p className={`mt-4 border-t border-hero-ink/15 pt-3 text-xs leading-5 ${short ? "text-hero-warn" : "text-hero-muted"}`}>
        {short
          ? `Jatah ${rupiah(deposit)} belum cukup untuk semua rencana. Tambah jatahnya, atau kurangi pengeluaran rutin dan target tabungan.`
          : `Dari jatah ${rupiah(deposit)} untuk ${preview.days} hari, sebelum ada pembayaran yang dicatat.`}
      </p>
    </section>
  );
}
