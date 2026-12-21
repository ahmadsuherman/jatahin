import { calculations, safeDailyFormula, safeDailySummary, safeDailyNotes } from "./budget-formulas-content";

export function BudgetFormulas() {
  return (
    <section aria-labelledby="perhitungan-jatah" className="mt-9 border-t border-line/15 pt-7">
      <p className="eyebrow">Angkanya datang dari mana?</p>
      <h2 id="perhitungan-jatah" className="mt-3 text-2xl font-semibold tracking-tight">Cara Jatahin menghitung</h2>
      <dl className="mt-5 divide-y divide-line/15">
        {calculations.map((item) => (
          <div key={item.title} className="py-5 first:pt-0">
            <dt className="text-sm font-semibold">{item.title}</dt>
            <dd className="mt-2">
              <p className="text-sm font-medium leading-6 text-accent">{item.formula}</p>
              <p className="mt-2 text-sm leading-6 text-muted">{item.explanation}</p>
            </dd>
          </div>
        ))}
      </dl>
      <div className="glass mt-2 p-5">
        <h3 className="text-lg font-semibold">Jatah aman per hari</h3>
        <div className="my-5 text-center text-sm font-semibold leading-6 text-accent" aria-label="Saldo tersisa dikurangi sisa anggaran rutin dan jatah nabung sisa periode, dibagi hari tersisa">
          <p className="border-b border-accent/25 pb-3">Saldo tersisa − sisa anggaran rutin − jatah nabung sisa periode</p>
          <p className="pt-3">Hari tersisa</p>
        </div>
        <p className="text-sm leading-6 text-muted">
          {safeDailySummary}
        </p>
        <ul className="mt-4 space-y-3 text-sm leading-6 text-muted">
          {safeDailyNotes.map((note) => <li key={note}>{note}</li>)}
        </ul>
      </div>
    </section>
  );
}
