import { FORECAST_DAYS, type routineForecast } from "@/domain/routine-forecast";
import { displayDay, parseDay } from "@/lib/calendar";
import { rupiah, shortRupiah } from "@/lib/money";

const weekday = new Intl.DateTimeFormat("id-ID", { timeZone: "UTC", weekday: "short" });

export function RoutineSummary({ forecast, count }: { forecast: ReturnType<typeof routineForecast>; count: number }) {
  const highest = Math.max(...forecast.week.map((day) => day.total), 1);
  return (
    <section aria-label="Perkiraan pengeluaran rutin" className="hero-card">
      <p className="text-sm font-medium text-hero-muted">Perkiraan {FORECAST_DAYS} hari ke depan</p>
      <p className="mt-1 break-words text-[min(1.875rem,9.4vw)] font-semibold leading-tight tracking-[-.05em] tabular-nums min-[360px]:text-4xl">
        {rupiah(forecast.total)}
      </p>
      <p className="mt-1 text-xs leading-5 text-hero-muted">Dari {count} pengeluaran rutin sesuai jadwalnya.</p>
      <p className="mt-5 text-xs font-medium text-hero-muted">7 hari ke depan</p>
      <ol className="mt-2 grid grid-cols-7 gap-1.5">
        {forecast.week.map((day, index) => (
          <li key={day.date} className="text-center">
            <span className="sr-only">{displayDay(day.date, true)}: {day.total ? rupiah(day.total) : "tidak ada"}</span>
            <span aria-hidden="true" className="block">
              <span className="flex h-16 items-end rounded-lg bg-hero-ink/10">
                {day.total > 0 && (
                  <span
                    className={`block w-full rounded-lg ${index === 0 ? "bg-hero-warm" : "bg-hero-ink/70"}`}
                    style={{ height: `${Math.max(12, (day.total / highest) * 100)}%` }}
                  />
                )}
              </span>
              <span className={`mt-1.5 block text-[0.6875rem] leading-4 ${index === 0 ? "font-semibold" : "text-hero-muted"}`}>
                {weekday.format(parseDay(day.date))}
              </span>
              <span className="block text-[0.625rem] leading-4 tracking-tight text-hero-muted tabular-nums">
                {day.total ? shortRupiah(day.total) : "–"}
              </span>
            </span>
          </li>
        ))}
      </ol>
    </section>
  );
}
