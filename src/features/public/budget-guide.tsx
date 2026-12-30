import type { IconName } from "@/components/ui/icon";
import { guideSteps } from "./budget-guide-content";
import { IconBadge } from "./public-ui";

const icons: readonly IconName[] = ["wallet", "calendar", "check", "plus", "piggy", "eye"];

export function BudgetGuide() {
  return (
    <ol className="space-y-4">
      {guideSteps.map((step, index) => (
        <li key={step.title} className="glass reveal p-5">
          <div className="flex items-center gap-3">
            <IconBadge icon={icons[index] ?? "check"} tone={index % 2 ? "amber" : "accent"} />
            <p className="eyebrow">Langkah {index + 1}</p>
          </div>
          <h2 className="mt-4 text-xl font-semibold leading-7 tracking-tight">{step.title}</h2>
          <p className="mt-2 text-sm leading-7 text-muted">{step.text}</p>
        </li>
      ))}
    </ol>
  );
}
