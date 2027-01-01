"use client";
import { useState } from "react";
import { KikiMoodIcon } from "@/components/mascot/kiki-head";
import { messageTemplates, templateCategories, type MessageTemplate, type TemplateCategory } from "@/domain/message-templates";

/** Pustaka template yang sama untuk notifikasi dan email. */
export function TemplatePicker({ selected, onPick }: { selected: string | null; onPick: (template: MessageTemplate) => void }) {
  const [category, setCategory] = useState<TemplateCategory>(
    () => messageTemplates.find(({ id }) => id === selected)?.category ?? "kembali",
  );
  return (
    <div role="group" aria-label="Template" className="space-y-3">
      <p className="text-sm font-medium">Mulai dari template</p>
      <div role="group" aria-label="Kategori template" className="grid grid-cols-2 gap-2">
        {templateCategories.map(({ id, label }) => (
          <button key={id} type="button" aria-pressed={category === id} onClick={() => setCategory(id)}
            className="tile choice min-h-10 !rounded-xl px-2 text-xs font-semibold">{label}</button>
        ))}
      </div>
      <div className="grid grid-cols-2 gap-2.5 pt-1 min-[360px]:grid-cols-3">
        {messageTemplates.filter((template) => template.category === category).map((template) => (
          <button key={template.id} type="button" aria-pressed={selected === template.id} onClick={() => onPick(template)}
            className="tile choice flex flex-col items-center gap-1.5 !rounded-xl px-1.5 py-2.5 text-center text-[0.6875rem] font-medium leading-4">
            <KikiMoodIcon mood={template.mood} size={44} />{template.label}
          </button>
        ))}
      </div>
    </div>
  );
}
