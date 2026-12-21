"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Reorder } from "framer-motion";
import { initialResult } from "@/lib/action-result";
import { reorderTemplatesAction } from "./actions";
import type { TemplateView } from "./template-form";
import { TemplateOrderItem } from "./template-order-item";

export function TemplateList({ templates, periodEnd }: { templates: TemplateView[]; periodEnd?: string }) {
  const [ids, setIds] = useState(() => templates.map((item) => item.id));
  const order = useRef(ids);
  const saved = useRef(ids);
  const busy = useRef(false);
  const [pending, setPending] = useState(false);
  const [feedback, setFeedback] = useState(initialResult);
  const router = useRouter();

  useEffect(() => {
    const next = templates.map((item) => item.id);
    saved.current = next;
    order.current = next;
    setIds(next);
  }, [templates]);

  function reorder(next: string[]) {
    order.current = next;
    setIds(next);
  }

  async function persist(next: string[]) {
    if (busy.current || next.every((id, index) => id === saved.current[index])) return;
    busy.current = true;
    setPending(true);
    setFeedback(initialResult);
    const form = new FormData();
    next.forEach((id) => form.append("ids", id));
    try {
      const result = await reorderTemplatesAction(initialResult, form);
      setFeedback(result);
      if (result.status === "success") saved.current = next;
      else reorder(saved.current);
      router.refresh();
    } catch {
      reorder(saved.current);
      setFeedback({ status: "error", message: "Urutan belum tersimpan. Periksa koneksimu dan coba lagi." });
    } finally {
      busy.current = false;
      setPending(false);
    }
  }

  function move(index: number, direction: -1 | 1) {
    const next = [...ids];
    const destination = index + direction;
    if (busy.current || destination < 0 || destination >= next.length) return;
    [next[index], next[destination]] = [next[destination], next[index]];
    reorder(next);
    void persist(next);
  }

  const items = new Map(templates.map((item) => [item.id, item]));
  return (
    <div className="space-y-3">
      <p className="text-xs leading-5 text-muted">
        Geser pegangan untuk mengatur urutan, atau gunakan tombol naik dan turun.
        Urutan otomatis tersimpan untuk daftar harian yang dibuat berikutnya.
        Daftar yang sudah dibuat tetap memakai urutan sebelumnya.
      </p>
      <Reorder.Group axis="y" values={ids} onReorder={reorder} className="space-y-3" aria-label="Urutan pengeluaran rutin">
        {ids.map((id, index) => {
          const template = items.get(id);
          return template && (
            <TemplateOrderItem
              key={id}
              template={template}
              index={index}
              count={ids.length}
              pending={pending}
              onMove={(direction) => move(index, direction)}
              onDragEnd={() => { void persist(order.current); }}
              periodEnd={periodEnd}
            />
          );
        })}
      </Reorder.Group>
      <p role={feedback.status === "error" ? "alert" : "status"} aria-live="polite" className={`text-xs ${feedback.status === "error" ? "text-danger" : "text-muted"}`}>
        {pending ? "Menyimpan urutan…" : feedback.message}
      </p>
    </div>
  );
}
