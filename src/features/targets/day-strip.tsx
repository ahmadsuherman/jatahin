import Link from "@/components/ui/app-link";
import { Icon } from "@/components/ui/icon";
import type { weekStrip, WeekDay } from "@/domain/week-strip";
import { displayDay, parseDay } from "@/lib/calendar";

const weekday = new Intl.DateTimeFormat("id-ID", { timeZone: "UTC", weekday: "short" });
const month = new Intl.DateTimeFormat("id-ID", { timeZone: "UTC", month: "long", year: "numeric" });

export const dayHref = (date: string, today: string) => (date === today ? "/hari-ini" : `/hari-ini?hari=${date}`);

function dayLabel(day: WeekDay, today: string) {
  const plan = day.total ? `${day.paid} dari ${day.total} dibayar` : "tanpa rencana";
  return `${displayDay(day.date, true)}${day.date === today ? " (hari ini)" : ""}, ${plan}`;
}

function WeekLink({ date, today, label, icon }: { date: string | null; today: string; label: string; icon: "back" | "chevron" }) {
  const className = "secondary h-10 !min-h-0 w-10 !rounded-xl !p-0";
  return date ? (
    <Link href={dayHref(date, today)} scroll={false} aria-label={label} className={className}>
      <Icon name={icon} className="h-4 w-4" />
    </Link>
  ) : (
    <button type="button" disabled aria-label={label} className={className}>
      <Icon name={icon} className="h-4 w-4" />
    </button>
  );
}

export function DayStrip({ week, selected, today }: { week: ReturnType<typeof weekStrip>; selected: string; today: string }) {
  return (
    <nav aria-label="Pilih hari">
      <div className="mb-3 flex items-center gap-2">
        <p className="min-w-0 flex-1 text-sm font-medium">{month.format(parseDay(selected))}</p>
        {selected !== today && (
          <Link href="/hari-ini" scroll={false} className="secondary h-10 !min-h-0 !rounded-xl !px-3 !py-0 text-xs">
            Ke hari ini
          </Link>
        )}
        <WeekLink date={week.previous} today={today} label="Minggu sebelumnya" icon="back" />
        <WeekLink date={week.next} today={today} label="Minggu berikutnya" icon="chevron" />
      </div>
      <ol className="grid grid-cols-7 gap-1.5">
        {week.days.map((day) => {
          const content = (
            <>
              <span className="text-[0.6875rem]">{weekday.format(parseDay(day.date))}</span>
              <span className="text-base font-semibold leading-5 tabular-nums">{Number(day.date.slice(8))}</span>
              <span className="day-mark" data-status={day.status}>
                {day.status === "done" && <Icon name="check" strokeWidth={3.5} className="h-3 w-3" />}
              </span>
            </>
          );
          return (
            <li key={day.date}>
              {day.status === "outside" ? (
                <span aria-hidden="true" className="flex h-[4.25rem] flex-col items-center justify-center gap-0.5 text-muted opacity-45">{content}</span>
              ) : (
                <Link
                  href={dayHref(day.date, today)}
                  scroll={false}
                  aria-label={dayLabel(day, today)}
                  aria-current={day.date === selected ? "date" : undefined}
                  data-today={day.date === today ? "" : undefined}
                  className="tile day-key flex h-[4.25rem] flex-col items-center justify-center gap-0.5"
                >
                  {content}
                </Link>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
