import { ECDH } from "node:crypto";
import { z } from "zod";

const endpointSchema = z.url().max(4096).refine((value) => {
  const url = new URL(value);
  const host = url.hostname;
  return url.protocol === "https:" && !url.username && !url.password &&
    !url.hash && (!url.port || url.port === "443") && (
      host === "fcm.googleapis.com" ||
      host === "updates.push.services.mozilla.com" ||
      host === "web.push.apple.com" || host.endsWith(".push.apple.com") ||
      host.endsWith(".notify.windows.com")
    );
}, "Layanan push perangkat ini belum didukung.");

const keySchema = (bytes: number) => z.string().max(128).regex(/^[A-Za-z0-9_-]+$/)
  .refine((value) => Buffer.from(value, "base64url").length === bytes);

export const subscriptionSchema = z.strictObject({
  endpoint: endpointSchema,
  expirationTime: z.number().int().min(0).max(4_102_444_800_000).nullable().optional(),
  keys: z.strictObject({
    auth: keySchema(16),
    p256dh: keySchema(65).refine((value) => {
      try {
        const key = Buffer.from(value, "base64url");
        return key[0] === 4 && ECDH.convertKey(key, "prime256v1").length === 65;
      } catch { return false; }
    }, "Kunci notifikasi tidak valid."),
  }),
});
export type PushSubscriptionData = z.infer<typeof subscriptionSchema>;
export const subscribeSchema = z.strictObject({
  intent: z.literal("subscribe"),
  subscription: subscriptionSchema,
});
export const disableSchema = z.strictObject({ intent: z.literal("disable") });
export const detachSchema = z.strictObject({ intent: z.literal("detach") });
