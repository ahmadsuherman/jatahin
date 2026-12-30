"use server";
import { revalidatePath } from "next/cache";
import { managedIdSchema } from "@/features/admin/schema";
import { actionError, InputError, type ActionResult } from "@/lib/action-result";
import { configuredPush } from "@/lib/push-env";
import { validated } from "@/lib/validation";
import { createBroadcast, dispatchBroadcast, sendTestPush } from "@/server/notifications/broadcast";
import { actionAdmin } from "@/server/require-admin";
import { broadcastSchema } from "./schema";

const page = "/profil/kirim-notifikasi";

async function deliver(id: string): Promise<ActionResult> {
  const { accepted, waiting } = await dispatchBroadcast(id);
  revalidatePath(page);
  return {
    status: "success",
    message: waiting
      ? `Diterima ${accepted} perangkat. ${waiting} lagi belum terkirim, lanjutkan dari riwayat di bawah.`
      : `Diterima ${accepted} perangkat.`,
  };
}

export async function sendBroadcastAction(_previous: ActionResult, form: FormData): Promise<ActionResult> {
  try {
    const admin = await actionAdmin();
    const { intent, requestKey, ...content } = validated(broadcastSchema, Object.fromEntries(form));
    if (!configuredPush()) throw new InputError("Layanan notifikasi belum dikonfigurasi di server.");
    if (intent === "uji")
      return { status: "success", message: `Percobaan dikirim ke ${await sendTestPush(admin.id, content)} perangkatmu.` };
    return await deliver(await createBroadcast({ ...content, requestKey }));
  } catch (error) { return actionError(error); }
}

export async function resumeBroadcastAction(_previous: ActionResult, form: FormData): Promise<ActionResult> {
  try {
    await actionAdmin();
    const { id } = validated(managedIdSchema, Object.fromEntries(form));
    if (!configuredPush()) throw new InputError("Layanan notifikasi belum dikonfigurasi di server.");
    return await deliver(id);
  } catch (error) { return actionError(error); }
}
