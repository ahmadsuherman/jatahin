import webPush from "web-push";
import type { KikiMood } from "../../domain/kiki-mood";
import { pushConfig } from "../../lib/push-env";
import { subscriptionSchema } from "../../features/notifications/schema";

export type PushRecipient = { endpoint: string; p256dh: string; auth: string };
export type PushMessage = { title: string; body: string; url: string; tag: string; mood?: KikiMood };
export type PushSendResult =
  | { status: "accepted" }
  | { status: "expired" }
  | { status: "retry"; statusCode: number | null; retryAfterSeconds?: number };
export type PushSender = (recipient: PushRecipient, message: PushMessage, ttl: number) => Promise<PushSendResult>;

export const sendPush: PushSender = async (recipient, message, ttl) => {
  const config = pushConfig();
  if (!config) throw new Error("PushConfigurationError");
  const parsed = subscriptionSchema.safeParse({
    endpoint: recipient.endpoint,
    keys: { p256dh: recipient.p256dh, auth: recipient.auth },
  });
  if (!parsed.success) return { status: "expired" };
  try {
    await webPush.sendNotification(parsed.data, JSON.stringify(message), {
      vapidDetails: config,
      contentEncoding: "aes128gcm",
      timeout: 5000,
      TTL: Math.min(86_400, Math.max(1, ttl)),
      urgency: "normal",
      topic: message.tag.replaceAll("-", "").slice(0, 32),
    });
    return { status: "accepted" };
  } catch (error) {
    const statusCode = error instanceof webPush.WebPushError ? error.statusCode : null;
    if (statusCode === 404 || statusCode === 410) return { status: "expired" };
    const retryAfter = error instanceof webPush.WebPushError ? error.headers["retry-after"] : undefined;
    const seconds = typeof retryAfter === "string" && /^\d+$/.test(retryAfter) ? Number(retryAfter) : undefined;
    return { status: "retry", statusCode, retryAfterSeconds: seconds };
  }
};
