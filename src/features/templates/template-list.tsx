import { TemplateForm, type TemplateView } from "./template-form";
export function TemplateList({ templates }: { templates: TemplateView[] }) {
  return (
    <div className="space-y-3">
      {templates.map((template) => (
        <details
          key={template.id}
          className="rounded-2xl border border-line/10 bg-surface/30"
        >
          <summary className="cursor-pointer break-words px-5 py-4 text-sm font-semibold">
            {template.name}
            <span className="ml-3 text-xs font-normal text-muted">
              Edit template
            </span>
          </summary>
          <TemplateForm template={template} />
        </details>
      ))}
    </div>
  );
}
