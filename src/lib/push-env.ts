import { createECDH, timingSafeEqual, createHash } from "node:crypto";
import { z } from "zod";

const schema = z.object({
  VAPID_PUBLIC_KEY: z.string().regex(/^[A-Za-z0-9_-]{87}$/),
  VAPID_PRIVATE_KEY: z.string().regex(/^[A-Za-z0-9_-]{43}$/),
  VAPID_SUBJECT: z.string().max(255).refine((value) => {
    if (value.startsWith("mailto:")) return z.email().safeParse(value.slice(7)).success;
    try {
      const url = new URL(value);
      return url.protocol === "https:" && !url.username && !url.password &&
        !["localhost", "127.0.0.1", "[::1]"].includes(url.hostname);
    } catch { return false; }
  }),
});

export function pushConfig(env: Record<string, string | undefined> = process.env) {
  const parsed = schema.safeParse(env);
  if (!parsed.success) return null;
  try {
    const key = createECDH("prime256v1");
    key.setPrivateKey(Buffer.from(parsed.data.VAPID_PRIVATE_KEY, "base64url"));
    if (key.getPublicKey().toString("base64url") !== parsed.data.VAPID_PUBLIC_KEY) return null;
    return {
      publicKey: parsed.data.VAPID_PUBLIC_KEY,
      privateKey: parsed.data.VAPID_PRIVATE_KEY,
      subject: parsed.data.VAPID_SUBJECT,
    };
  } catch { return null; }
}

export function cronAuthorized(header: string | null, secret = process.env.CRON_SECRET): boolean {
  if (!secret || secret.length < 32 || !header) return false;
  const digest = (value: string) => createHash("sha256").update(value).digest();
  return timingSafeEqual(digest(header), digest(`Bearer ${secret}`));
}

export function configuredPush(env: Record<string, string | undefined> = process.env) {
  return (env.CRON_SECRET?.length ?? 0) >= 32 ? pushConfig(env) : null;
}
