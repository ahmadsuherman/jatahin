import type { DailyTarget } from "@prisma/client";
import { TargetRow } from "./target-row";
import { dayKey } from "@/lib/calendar";
import { calculateKikiState } from "@/domain/kiki-state";
import { KikiMascot } from "@/components/mascot/kiki-mascot";
export function DailyChecklist({
  targets,
  today,
  date = today,
  extras = [],
  mascot = true,
}: {
  targets: DailyTarget[];
  today: string;
  date?: string;
  extras?: readonly { amount: number }[];
  mascot?: boolean;
}) {
  return (
    <div>
      {mascot && <KikiMascot date={date} budget={calculateKikiState(targets, extras)} />}
      {targets.map((target) => (
        <TargetRow
          key={target.id}
          editable={dayKey(target.targetOn) <= today}
          target={{
            id: target.id,
            name: target.name,
            plannedAmount: target.plannedAmount,
            actualAmount: target.actualAmount,
            paid: target.paidAt !== null,
            version: target.version,
            date: dayKey(target.targetOn),
          }}
        />
      ))}
    </div>
  );
}
