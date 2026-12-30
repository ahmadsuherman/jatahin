"use client";

import { Reorder, useDragControls } from "framer-motion";
import { Icon } from "@/components/ui/icon";
import { rupiah } from "@/lib/money";
import { useReducedMotion } from "@/lib/use-reduced-motion";
import { TemplateForm, type TemplateView } from "./template-form";
import { ScheduleMarks } from "./schedule-marks";
import { amountUnit } from "@/domain/routine-schedule";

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
      whileDrag={reduced ? undefined : { scale: 1.02 }}
      className="routine-card"
    >
      <div className="flex items-start gap-2 p-3">
        <button
          type="button"
          className="secondary h-10 !min-h-0 w-9 shrink-0 cursor-grab touch-none !rounded-xl !p-0 text-muted active:cursor-grabbing"
          aria-label={`Geser urutan: ${template.name}`}
          disabled={pending}
          onPointerDown={(event) => { if (!pending) controls.start(event); }}
          tabIndex={-1}
        >
          <Icon name="grip" className="h-5 w-5" />
        </button>
        <div className="min-w-0 flex-1 px-1">
          <p className="break-words text-sm font-semibold leading-5">{template.name}</p>
          <span className="mt-0.5 block text-xs text-muted tabular-nums">
            {rupiah(template.plannedAmount)} / {amountUnit(template)}
          </span>
          <ScheduleMarks schedule={template} />
          <span className="sr-only">Posisi {index + 1} dari {count}</span>
        </div>
        <span className="flex shrink-0 flex-col gap-2">
          {([-1, 1] as const).map((direction) => (
            <button
              key={direction}
              type="button"
              disabled={pending || (direction === -1 ? index === 0 : index === count - 1)}
              aria-label={`${direction === -1 ? "Naikkan" : "Turunkan"}: ${template.name}`}
              onClick={() => onMove(direction)}
              className="secondary h-9 !min-h-0 w-10 !rounded-xl !p-0 text-accent"
            >
              <Icon name={direction === -1 ? "up" : "down"} className="h-4 w-4" />
            </button>
          ))}
        </span>
      </div>
      <details className="group/edit border-t border-line/10 p-1">
        <summary className="row-press flex min-h-11 cursor-pointer list-none items-center gap-2 px-3 text-xs font-semibold text-accent">
          <Icon name="edit" className="h-4 w-4" />
          <span className="flex-1">Edit pengeluaran<span className="sr-only">: {template.name}</span></span>
          <Icon name="down" className="h-4 w-4 text-muted transition-transform duration-200 group-open/edit:rotate-180" />
        </summary>
        <div className="px-3 pb-4 pt-3">
          <TemplateForm template={template} periodEnd={periodEnd} />
        </div>
      </details>
    </Reorder.Item>
  );
}
