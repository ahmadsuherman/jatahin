import { createHmac, timingSafeEqual } from "node:crypto";

const sign = (userId: string, secret: string) => createHmac("sha256", secret).update(`jatahin-email:${userId}`).digest("base64url");

/** Tautan berhenti berlangganan: tanpa login, tetapi hanya berlaku untuk akun yang ditandatangani. */
export function emailToken(userId: string, secret = process.env.AUTH_SECRET) {
  if (!secret) throw new Error("AUTH_SECRET belum diisi.");
  return `${userId}.${sign(userId, secret)}`;
}
export function emailTokenUser(token: string, secret = process.env.AUTH_SECRET): string | null {
  const match = /^([a-z0-9]{1,30})\.([A-Za-z0-9_-]{43})$/.exec(token);
  if (!match || !secret) return null;
  return timingSafeEqual(Buffer.from(match[2]), Buffer.from(sign(match[1], secret))) ? match[1] : null;
}
