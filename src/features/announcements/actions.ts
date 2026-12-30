"use server";
import { revalidatePath, revalidateTag } from "next/cache";
import { actionError, type ActionResult } from "@/lib/action-result";
import { validated } from "@/lib/validation";
import { announcementTag } from "@/server/queries/announcements";
import { actionAdmin } from "@/server/require-admin";
import { deleteAnnouncement, publishAnnouncement, saveAnnouncement } from "@/server/services/manage-announcements";
import { announcementIdSchema, announcementSchema, announcementToggleSchema } from "./schema";

/** Akses diperiksa sebelum isian dibaca. */
async function change(run: () => Promise<string>): Promise<ActionResult> {
  try {
    await actionAdmin();
    const message = await run();
    revalidateTag(announcementTag);
    revalidatePath("/", "layout");
    return { status: "success", message };
  } catch (error) {
    return actionError(error);
  }
}

export async function saveAnnouncementAction(_previous: ActionResult, form: FormData) {
  return change(async () => {
    const data = validated(announcementSchema, Object.fromEntries(form));
    await saveAnnouncement(data);
    return data.id ? "Pengumuman diperbarui." : "Pengumuman disimpan.";
  });
}
export async function publishAnnouncementAction(_previous: ActionResult, form: FormData) {
  return change(async () => {
    const { id, published } = validated(announcementToggleSchema, Object.fromEntries(form));
    await publishAnnouncement(id, published === "true");
    return published === "true" ? "Pengumuman ditayangkan." : "Pengumuman dijeda.";
  });
}
export async function deleteAnnouncementAction(_previous: ActionResult, form: FormData) {
  return change(async () => {
    await deleteAnnouncement(validated(announcementIdSchema, Object.fromEntries(form)).id);
    return "Pengumuman dihapus.";
  });
}
