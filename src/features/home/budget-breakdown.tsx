"use client";
import { useState } from "react";
import { budgetBreakdown, type BudgetPartId } from "@/domain/budget-breakdown";
import { BudgetAmount } from "@/features/budget/budget-amount";
import { Icon } from "@/components/ui/icon";

const details: Record<BudgetPartId, { label: string; color: string; note: string }> = {
  paid: { label: "Pengeluaran rutin", color: "bg-accent", note: "Pembayaran rutin yang sudah kamu centang, memakai nominal aktual." },
  extra: { label: "Pengeluaran tambahan", color: "bg-mascot", note: "Belanja di luar rencana yang dicatat lewat Tambah." },
  saved: { label: "Ditabung", color: "bg-mascot-stripe", note: "Setoran tabungan dikurangi penarikan selama periode ini." },
  routine: { label: "Sisa anggaran rutin", color: "bg-accent/50", note: "Disisihkan untuk pengeluaran rutin yang belum dicatat." },
  savings: { label: "Jatah nabung berikutnya", color: "bg-mascot/45", note: "Disisihkan untuk target tabungan sampai periode ini berakhir." },
  free: { label: "Bebas dipakai", color: "bg-line/20", note: "Sisa setelah semua rencana disisihkan. Angka ini dibagi rata menjadi jatah aman per hari." },
};

export function BudgetBreakdown({ deposit, budget, ended = false }: {
  deposit: number;
  ended?: boolean;
  budget: Parameters<typeof budgetBreakdown>[0];
}) {
  const [selected, setSelected] = useState<BudgetPartId | null>(null);
  const parts = budgetBreakdown(budget).filter(
    (part) => part.amount !== 0 || (part.id !== "saved" && part.id !== "savings"),
  );
  return (
    <section aria-labelledby="rincian-jatah">
      <div className="flex items-baseline justify-between gap-3">
        <h2 id="rincian-jatah" className="section-title">Ke mana jatahmu</h2>
        <p className="text-sm text-muted tabular-nums">dari <BudgetAmount amount={deposit} /></p>
      </div>
      <div className="mt-4 flex h-4 gap-[3px]" aria-hidden="true">
        {parts.filter((part) => part.share > 0).map((part) => (
          <span
            key={part.id}
            style={{ flexGrow: part.share, flexBasis: 0 }}
            className={`min-w-1 rounded-[5px] transition-[flex-grow,opacity] duration-500 ${details[part.id].color} ${selected && selected !== part.id ? "opacity-25" : ""}`}
          />
        ))}
      </div>
      <ul className="mt-3">
        {parts.map((part) => {
          const { label, color, note } = details[part.id];
          const open = selected === part.id;
          const short = part.id === "free" && part.amount < 0;
          return (
            <li key={part.id} className="border-b border-line/10 last:border-0">
              <button
                type="button"
                aria-expanded={open}
                aria-controls={`rincian-${part.id}`}
                onClick={() => setSelected(open ? null : part.id)}
                className="row-press flex min-h-12 w-full items-center gap-3 text-left text-sm"
              >
                <span aria-hidden="true" className={`h-3 w-3 shrink-0 rounded-[4px] ${short ? "bg-danger" : color}`} />
                <span className="min-w-0 flex-1">{short ? "Kurang untuk rencana" : label}</span>
                <span className={`font-semibold tabular-nums ${short ? "text-danger" : ""}`}><BudgetAmount amount={part.amount} /></span>
                <Icon name="down" className={`h-4 w-4 shrink-0 text-muted transition-transform duration-200 ${open ? "rotate-180" : ""}`} />
              </button>
              <div id={`rincian-${part.id}`} hidden={!open} className="pb-4 pl-6 pr-7 text-xs leading-5 text-muted">
                {ended && part.id === "free" ? "Sisa jatah setelah semua pengeluaran dan rencana periode ini." : note}
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
