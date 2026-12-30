import { isMonthly, scheduleLabel, type RoutineSchedule } from "@/domain/routine-schedule";

const initials = ["S", "S", "R", "K", "J", "S", "M"];

/** Jadwal ringkas: tujuh kotak hari untuk mingguan, teks tanggal untuk bulanan. */
export function ScheduleMarks({ schedule }: { schedule: RoutineSchedule }) {
  const label = scheduleLabel(schedule);
  if (isMonthly(schedule))
    return <span className="mt-2 inline-block rounded-lg bg-amber/15 px-2 py-1 text-[0.6875rem] font-semibold leading-4 text-amber">{label}</span>;
  return (
    <span className="mt-2 flex gap-1">
      <span className="sr-only">{label}</span>
      {initials.map((initial, index) => (
        <span
          key={index}
          aria-hidden="true"
          className={`flex h-5 w-5 items-center justify-center rounded-md text-[0.625rem] font-semibold ${schedule.activeDaysMask & (1 << index) ? "bg-accent/15 text-accent" : "bg-line/5 text-muted/60"}`}
        >
          {initial}
        </span>
      ))}
    </span>
  );
}
