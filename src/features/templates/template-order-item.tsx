"use client";

import { Reorder, useDragControls } from "framer-motion";
import { Icon } from "@/components/ui/icon";
import { rupiah } from "@/lib/money";
import { useReducedMotion } from "@/lib/use-reduced-motion";
import { TemplateForm, type TemplateView } from "./template-form";
import { amountUnit, scheduleLabel } from "@/domain/routine-schedule";

export function TemplateOrderItem({
  template, index, count, pending, onMove, onDragEnd, periodEnd,
}: {
  template: TemplateView;
  periodEnd?: string;
  index: number;
  count: number;
  pending: boolean;
  onMove: (direction: -1 | 1) => void;
  onDragEnd: () => void;
}) {
  const controls = useDragControls();
  const reduced = useReducedMotion();
  return (
    <Reorder.Item
      value={template.id}
      dragListener={false}
      dragControls={controls}
      drag={pending ? false : "y"}
      layout="position"
      transition={reduced ? { duration: 0 } : { type: "spring", stiffness: 450, damping: 36 }}
      onDragEnd={onDragEnd}
      tabIndex={-1}
      className="relative rounded-2xl border border-line/10 bg-canvas"
    >
      <div className="flex items-center gap-1 px-2 py-2">
        <button
          type="button"
          className="flex h-11 w-11 shrink-0 touch-none items-center justify-center rounded-xl text-muted disabled:opacity-40"
          aria-label={`Geser urutan: ${template.name}`}
          disabled={pending}
          onPointerDown={(event) => { if (!pending) controls.start(event); }}
          tabIndex={-1}
        >
          <Icon name="grip" className="h-5 w-5" />
        </button>
        <div className="min-w-0 flex-1 px-1">
          <p className="break-words text-sm font-semibold">{template.name}</p>
          <p className="mt-1 text-xs text-muted">
            {rupiah(template.plannedAmount)} / {amountUnit(template)} · {scheduleLabel(template)}
          </p>
          <span className="sr-only">Posisi {index + 1} dari {count}</span>
        </div>
        {([-1, 1] as const).map((direction) => (
          <button
            key={direction}
            type="button"
            disabled={pending || (direction === -1 ? index === 0 : index === count - 1)}
            aria-label={`${direction === -1 ? "Naikkan" : "Turunkan"}: ${template.name}`}
            onClick={() => onMove(direction)}
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-accent hover:bg-accent/5 disabled:opacity-30"
          >
            <Icon name={direction === -1 ? "up" : "down"} className="h-4 w-4" />
          </button>
        ))}
      </div>
      <details className="border-t border-line/10">
        <summary className="min-h-11 cursor-pointer px-5 py-3 text-xs font-medium text-accent">
          Edit pengeluaran<span className="sr-only">: {template.name}</span>
        </summary>
        <TemplateForm template={template} periodEnd={periodEnd} />
      </details>
    </Reorder.Item>
  );
}
