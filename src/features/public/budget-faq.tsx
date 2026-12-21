import { faqQuestions } from "./budget-faq-content";

export function BudgetFaq() {
  return (
    <section aria-labelledby="pertanyaan-umum" className="mt-10">
      <h2 id="pertanyaan-umum" className="text-2xl font-semibold tracking-tight">Pertanyaan yang sering muncul</h2>
      <div className="mt-5 divide-y divide-line/15 border-y border-line/15">
        {faqQuestions.map((item) => (
          <details key={item.question} className="py-4">
            <summary className="cursor-pointer text-sm font-semibold leading-6">{item.question}</summary>
            <p className="mt-3 text-sm leading-7 text-muted">{item.answer}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
