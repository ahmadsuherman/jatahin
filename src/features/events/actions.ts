"use server";
import { managedIdSchema, managedToggleSchema } from "@/features/admin/schema";
import type { ActionResult } from "@/lib/action-result";
import { validated } from "@/lib/validation";
import { adminChange } from "@/server/admin-change";
import { eventTag } from "@/server/queries/events";
import { deleteEvent, publishEvent, saveEvent } from "@/server/services/manage-events";
import { eventSchema } from "./schema";

export async function saveEventAction(_previous: ActionResult, form: FormData) {
  return adminChange(eventTag, async () => {
    const data = validated(eventSchema, Object.fromEntries(form));
    await saveEvent(data);
    return data.id ? "Hiasan diperbarui." : "Hiasan disimpan.";
  });
}
export async function publishEventAction(_previous: ActionResult, form: FormData) {
  return adminChange(eventTag, async () => {
    const { id, published } = validated(managedToggleSchema, Object.fromEntries(form));
    await publishEvent(id, published === "true");
    return published === "true" ? "Hiasan ditayangkan." : "Hiasan dijeda.";
  });
}
export async function deleteEventAction(_previous: ActionResult, form: FormData) {
  return adminChange(eventTag, async () => {
    await deleteEvent(validated(managedIdSchema, Object.fromEntries(form)).id);
    return "Hiasan dihapus.";
  });
}
