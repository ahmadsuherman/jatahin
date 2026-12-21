import { guideSteps } from "./budget-guide-content";

export function BudgetGuide() {
  return (
    <ol className="mt-8 space-y-7">
      {guideSteps.map((step, index) => (
        <li key={step.title} className="border-t border-line/15 pt-6">
          <p className="eyebrow">Langkah {index + 1}</p>
          <h2 className="mt-3 text-xl font-semibold tracking-tight">{step.title}</h2>
          <p className="mt-3 text-sm leading-7 text-muted">{step.text}</p>
        </li>
      ))}
    </ol>
  );
}
