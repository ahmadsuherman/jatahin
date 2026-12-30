"use server";
import { z } from "zod";
import { AuthError } from "next-auth";
import { redirect } from "next/navigation";
import { auth, signIn, signOut } from "@/auth";
import { authIsConfigured } from "@/lib/env";
import { validated } from "@/lib/validation";
import { inviteTokenSchema } from "@/features/savings/schema";
import { pushDeviceHash, forgetPushDevice } from "@/server/notifications/device";
import { detachPushDevice } from "@/server/notifications/subscriptions";
export async function googleSignIn(form: FormData) {
  const { invite } = validated(
    z.object({ intent: z.literal("google"), invite: inviteTokenSchema.optional() }),
    Object.fromEntries(form),
  );
  if (!authIsConfigured()) redirect("/masuk?error=unavailable");
  try {
    await signIn("google", { redirectTo: invite ? `/undangan/${invite}` : "/beranda" });
  } catch (error) {
    if (error instanceof AuthError) redirect("/masuk?error=signin");
    throw error;
  }
}
export async function logout(form: FormData) {
  validated(
    z.object({ intent: z.literal("logout") }),
    Object.fromEntries(form),
  );
  const session = await auth();
  if (session?.user.id) await detachPushDevice(session.user.id, await pushDeviceHash());
  await forgetPushDevice();
  await signOut({ redirectTo: "/masuk" });
}
