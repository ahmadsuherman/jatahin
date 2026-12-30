import { Icon } from "@/components/ui/icon";
import { faqQuestions } from "./budget-faq-content";
import { SectionHeading } from "./public-ui";

export function BudgetFaq() {
  return (
    <section aria-labelledby="pertanyaan-umum" className="space-y-5">
      <SectionHeading id="pertanyaan-umum" title="Pertanyaan yang sering muncul" />
      <div className="space-y-3">
        {faqQuestions.map((item) => (
          <details key={item.question} className="fold">
            <summary>{item.question}<Icon name="down" className="fold-mark" /></summary>
            <p className="px-4 pb-4 text-sm leading-7 text-muted">{item.answer}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
