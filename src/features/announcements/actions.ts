"use server";
import { managedIdSchema, managedToggleSchema } from "@/features/admin/schema";
import type { ActionResult } from "@/lib/action-result";
import { validated } from "@/lib/validation";
import { adminChange } from "@/server/admin-change";
import { announcementTag } from "@/server/queries/announcements";
import { deleteAnnouncement, publishAnnouncement, saveAnnouncement } from "@/server/services/manage-announcements";
import { announcementSchema } from "./schema";

export async function saveAnnouncementAction(_previous: ActionResult, form: FormData) {
  return adminChange(announcementTag, async () => {
    const data = validated(announcementSchema, Object.fromEntries(form));
    await saveAnnouncement(data);
    return data.id ? "Pengumuman diperbarui." : "Pengumuman disimpan.";
  });
}
export async function publishAnnouncementAction(_previous: ActionResult, form: FormData) {
  return adminChange(announcementTag, async () => {
    const { id, published } = validated(managedToggleSchema, Object.fromEntries(form));
    await publishAnnouncement(id, published === "true");
    return published === "true" ? "Pengumuman ditayangkan." : "Pengumuman dijeda.";
  });
}
export async function deleteAnnouncementAction(_previous: ActionResult, form: FormData) {
  return adminChange(announcementTag, async () => {
    await deleteAnnouncement(validated(managedIdSchema, Object.fromEntries(form)).id);
    return "Pengumuman dihapus.";
  });
}
