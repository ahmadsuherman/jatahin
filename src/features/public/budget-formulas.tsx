import { calculations, safeDailySummary, safeDailyNotes } from "./budget-formulas-content";
import { SectionHeading } from "./public-ui";

export function BudgetFormulas() {
  return (
    <section aria-labelledby="perhitungan-jatah" className="space-y-5">
      <SectionHeading id="perhitungan-jatah" title="Cara Jatahin menghitung" />
      <div className="hero-card !p-6">
        <h3 className="text-lg font-semibold">Jatah aman per hari</h3>
        <div role="img" className="my-5 text-center text-sm font-semibold leading-6" aria-label="Saldo tersisa dikurangi sisa anggaran rutin dan jatah nabung sisa periode, dibagi hari tersisa">
          <p className="flex flex-wrap items-center justify-center gap-x-2 gap-y-2 border-b border-hero-ink/30 pb-4">
            {["Saldo tersisa", "Sisa anggaran rutin", "Jatah nabung sisa periode"].map((part, index) => (
              <span key={part} className="flex items-center gap-2">
                {index > 0 && <span className="text-hero-warm">−</span>}
                <span className="rounded-xl bg-hero-ink/15 px-3 py-1.5">{part}</span>
              </span>
            ))}
          </p>
          <p className="pt-4"><span className="rounded-xl bg-hero-warm px-3 py-1.5 text-[#33200a]">Hari tersisa</span></p>
        </div>
        <p className="text-sm leading-6 text-hero-muted">{safeDailySummary}</p>
      </div>
      <ul className="glass space-y-3 p-5 text-sm leading-6 text-muted">
        {safeDailyNotes.map((note) => <li key={note}>{note}</li>)}
      </ul>
      <dl className="space-y-3">
        {calculations.map((item) => (
          <div key={item.title} className="glass reveal p-5">
            <dt className="font-semibold">{item.title}</dt>
            <dd className="mt-3">
              <p className="rounded-xl bg-accent/10 px-3 py-2 text-sm font-medium leading-6 text-accent">{item.formula}</p>
              <p className="mt-3 text-sm leading-6 text-muted">{item.explanation}</p>
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
