"use server";

import { revalidatePath } from "next/cache";
import { reportActivity } from "@/server/activity/reporter";
import { actionError, InputError, type ActionResult } from "@/lib/action-result";
import { validated } from "@/lib/validation";
import { configuredPush } from "@/lib/push-env";
import { actionUser } from "@/server/require-user";
import { pushDeviceHash, forgetPushDevice } from "@/server/notifications/device";
import { savePushSubscription, disableDailyReminder, detachPushDevice } from "@/server/notifications/subscriptions";
import { subscribeSchema, disableSchema, detachSchema } from "./schema";

export async function subscribePushAction(input: unknown): Promise<ActionResult> {
  try {
    const data = validated(subscribeSchema, input);
    const user = await actionUser();
    if (!configuredPush()) throw new InputError("Layanan notifikasi sedang disiapkan.");
    const deviceHash = await pushDeviceHash(true);
    if (!deviceHash) throw new InputError("Perangkat belum berhasil dikenali.");
    await savePushSubscription(user.id, deviceHash, data.subscription);
    await reportActivity(user.id,{eventType:"reminder_preference_changed",entityType:"reminder",entityId:user.id});
    revalidatePath("/profil");
    return { status: "success", message: "Pengingat aktif. Kiki akan mengingatkan setiap pukul 12.00 WIB." };
  } catch (error) { return actionError(error); }
}

export async function disablePushAction(input: unknown): Promise<ActionResult> {
  try {
    validated(disableSchema, input);
    const user = await actionUser();
    await disableDailyReminder(user.id);
    await reportActivity(user.id,{eventType:"reminder_preference_changed",entityType:"reminder",entityId:user.id});
    revalidatePath("/profil");
    return { status: "success", message: "Pengingat dimatikan untuk semua perangkat akunmu." };
  } catch (error) { return actionError(error); }
}

export async function detachPushAction(input: unknown): Promise<ActionResult> {
  try {
    validated(detachSchema, input);
    const user = await actionUser();
    await detachPushDevice(user.id, await pushDeviceHash());
    await reportActivity(user.id,{eventType:"reminder_preference_changed",entityType:"reminder",entityId:user.id});
    await forgetPushDevice();
    revalidatePath("/profil");
    return { status: "success", message: "Notifikasi perangkat ini dilepaskan." };
  } catch (error) { return actionError(error); }
}
