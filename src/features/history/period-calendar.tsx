"use client";

import { useState } from "react";
import Link from "@/components/ui/app-link";
import { Icon } from "@/components/ui/icon";
import { displayDay, displayRange } from "@/lib/calendar";
import { rupiah, shortRupiah } from "@/lib/money";
import type { buildPeriodCalendar, CalendarDay } from "@/domain/period-calendar";

const WEEKDAYS = ["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"];
const monthName = (month: string) =>
  new Intl.DateTimeFormat("id-ID", { timeZone: "UTC", month: "long", year: "numeric" }).format(
    new Date(`${month}-01T00:00:00Z`),
  );

function DayCell({ day, selected, onSelect }: { day: CalendarDay; selected: boolean; onSelect: () => void }) {
  const label = `${displayDay(day.day, true)}${day.future ? ", belum tiba" : day.total ? `, ${rupiah(day.total)}` : ", tidak ada pengeluaran"}${day.overPlan ? ", melewati rencana" : ""}${day.saved ? `, ditabung ${rupiah(day.saved)}` : ""}`;
  return (
    <button
      type="button"
      onClick={onSelect}
      aria-pressed={selected}
      aria-label={label}
      data-level={day.future ? undefined : day.intensity}
      className={`cal-key flex aspect-[1/1.15] w-full min-w-0 flex-col justify-between px-0.5 py-1 text-left min-[360px]:px-1 text-[0.6875rem] leading-none ${day.future ? "text-muted" : ""}`}
    >
      <span className="flex items-start justify-between gap-0.5">
        <span className={selected ? "font-semibold" : ""}>{Number(day.day.slice(8))}</span>
        {day.overPlan && !day.future && <span className="h-1.5 w-1.5 cal-dot rounded-full bg-danger" aria-hidden="true" />}
      </span>
      {!day.future && day.total > 0 && (
        <span className="truncate text-[0.5625rem] font-medium tracking-tight min-[360px]:text-[0.625rem] tabular-nums">{shortRupiah(day.total)}</span>
      )}
      <span className="flex h-1.5 gap-0.5" aria-hidden="true">
        {!day.future && day.allPaid && <span className="cal-dot h-1.5 w-1.5 rounded-full bg-accent" />}
        {!day.future && day.extra > 0 && <span className="cal-dot h-1.5 w-1.5 rounded-full bg-amber" />}
        {day.saved !== 0 && <span className="cal-dot h-1.5 w-1.5 rounded-full border border-accent" />}
      </span>
    </button>
  );
}

export function PeriodCalendar({
  cycleId,
  startsOn,
  endsOn,
  depositAmount,
  today,
  calendar,
  previousHref,
  nextHref,
}: {
  cycleId: string;
  startsOn: string;
  endsOn: string;
  depositAmount: number;
  today: string;
  calendar: ReturnType<typeof buildPeriodCalendar>;
  previousHref: string | null;
  nextHref: string | null;
}) {
  const days = calendar.months.flatMap((month) => month.days);
  const initial = days.find((day) => day.day === today) ?? days[days.length - 1];
  const [selectedDay, setSelectedDay] = useState(initial.day);
  const selected = days.find((day) => day.day === selectedDay) ?? initial;
  return (
    <section aria-labelledby="calendar-title" className="space-y-4">
      <div className="flex items-center justify-between gap-2">
        {previousHref ? (
          <Link href={previousHref} scroll={false} aria-label="Periode sebelumnya" className="secondary h-11 w-11 shrink-0 !p-0">
            <Icon name="back" className="h-5 w-5" />
          </Link>
        ) : (
          <button type="button" disabled aria-label="Periode sebelumnya" className="secondary h-11 w-11 shrink-0 !p-0"><Icon name="back" className="h-5 w-5" /></button>
        )}
        <div className="min-w-0 text-center">
          <h2 id="calendar-title" className="text-sm font-semibold">
            {displayRange(startsOn, endsOn)}
          </h2>
          <p className="mt-0.5 text-xs text-muted tabular-nums">
            Terpakai {rupiah(calendar.spent)} dari {rupiah(depositAmount)}
          </p>
        </div>
        {nextHref ? (
          <Link href={nextHref} scroll={false} aria-label="Periode berikutnya" className="secondary h-11 w-11 shrink-0 !p-0">
            <Icon name="chevron" className="h-5 w-5" />
          </Link>
        ) : (
          <button type="button" disabled aria-label="Periode berikutnya" className="secondary h-11 w-11 shrink-0 !p-0"><Icon name="chevron" className="h-5 w-5" /></button>
        )}
      </div>
      <div className="glass p-3">
        <div className="grid grid-cols-7 gap-1 min-[360px]:gap-1.5" aria-hidden="true">
          {WEEKDAYS.map((day) => (
            <span key={day} className="pb-1 text-center text-[0.6875rem] text-muted">{day}</span>
          ))}
        </div>
        {calendar.months.map((month) => (
          <div key={month.month} className="mt-2">
            <p className="mb-1.5 text-xs font-medium text-muted">{monthName(month.month)}</p>
            <div className="grid grid-cols-7 gap-1 min-[360px]:gap-1.5">
              {Array.from({ length: month.leading }, (_, index) => (
                <span key={`blank-${index}`} aria-hidden="true" />
              ))}
              {month.days.map((day) => (
                <DayCell key={day.day} day={day} selected={day.day === selected.day} onSelect={() => setSelectedDay(day.day)} />
              ))}
            </div>
          </div>
        ))}
        <div className="mt-3 flex flex-wrap gap-x-3 gap-y-1 text-[0.6875rem] text-muted">
          <span className="flex items-center gap-1"><span className="h-1.5 w-1.5 rounded-full bg-accent" />Rutin lengkap</span>
          <span className="flex items-center gap-1"><span className="h-1.5 w-1.5 rounded-full bg-amber" />Ada tambahan</span>
          <span className="flex items-center gap-1"><span className="h-1.5 w-1.5 rounded-full bg-danger" />Lewat rencana</span>
          <span className="flex items-center gap-1"><span className="h-1.5 w-1.5 rounded-full border border-accent" />Ada tabungan</span>
          <span className="flex items-center gap-1"><span className="h-2.5 w-2.5 rounded-sm bg-accent/35" />Makin pekat, makin besar</span>
        </div>
      </div>
      <div className="glass p-4" aria-live="polite">
        <div className="flex items-baseline justify-between gap-3">
          <h3 className="text-sm font-semibold">{displayDay(selected.day, true)}</h3>
          <span className="text-sm font-semibold tabular-nums">{selected.future ? "" : rupiah(selected.total)}</span>
        </div>
        {selected.items.length ? (
          <ul className="mt-3 space-y-2 text-sm">
            {selected.items.map((item) => (
              <li key={item.id} className="flex items-start justify-between gap-3">
                <span className="flex min-w-0 items-start gap-2">
                  <Icon
                    name={item.kind === "tabungan" ? "piggy" : item.kind === "tambahan" ? "plus" : item.paid ? "check" : "clock"}
                    className={`mt-0.5 h-4 w-4 shrink-0 ${item.kind === "tambahan" ? "text-amber" : item.kind === "tabungan" || item.paid ? "text-accent" : "text-muted"}`}
                  />
                  <span className="min-w-0 break-words">
                    {item.href ? <Link href={item.href} className="inline-block underline decoration-line/30 underline-offset-4">{item.name}</Link> : item.name}
                    {item.kind === "rutin" && !item.paid && <span className="block text-xs text-muted">Belum dicatat</span>}
                    {item.kind === "tabungan" && <span className="block text-xs text-muted">Disisihkan, bukan pengeluaran</span>}
                  </span>
                </span>
                <span className="shrink-0 text-right tabular-nums text-muted">
                  {item.kind === "tabungan" && (item.amount < 0 ? "−" : "+")}
                  {rupiah(Math.abs(item.amount))}
                  {item.kind === "rutin" && item.paid && item.planned !== null && item.amount !== item.planned && (
                    <span className={`block text-xs ${item.amount > item.planned ? "text-danger" : "text-accent"}`}>
                      {item.amount > item.planned ? "+" : "−"}
                      {rupiah(Math.abs(item.amount - item.planned))}
                    </span>
                  )}
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-2 text-sm text-muted">
            {selected.future ? "Hari ini belum tiba." : "Tidak ada pengeluaran tercatat."}
          </p>
        )}
        <Link
          href={`/riwayat/${cycleId}?hari=${selected.day}#hari-${selected.day}`}
          className="secondary mt-4 w-full"
        >
          Buka rincian periode
          <Icon name="arrow" className="h-4 w-4" />
        </Link>
      </div>
    </section>
  );
}
