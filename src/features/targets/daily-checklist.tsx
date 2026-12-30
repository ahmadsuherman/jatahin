import type { DailyTarget } from "@prisma/client";
import { TargetRow } from "./target-row";
import { dayKey } from "@/lib/calendar";
export function DailyChecklist({ targets, today }: { targets: DailyTarget[]; today: string }) {
  return (
    <div>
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
