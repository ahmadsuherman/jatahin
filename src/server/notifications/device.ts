import { createHash, randomBytes } from "node:crypto";
import { cookies } from "next/headers";

const cookieName = "jatahin-push-device";
export const hashPushIdentity = (value: string) => createHash("sha256").update(value).digest("hex");

export async function pushDeviceHash(create = false): Promise<string | null> {
  const jar = await cookies();
  let token = jar.get(cookieName)?.value;
  if (!token || !/^[a-f0-9]{64}$/.test(token)) {
    if (!create) return null;
    token = randomBytes(32).toString("hex");
    jar.set(cookieName, token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production" && !/^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(process.env.AUTH_URL ?? ""),
      sameSite: "lax",
      path: "/",
      maxAge: 365 * 24 * 60 * 60,
    });
  }
  return hashPushIdentity(token);
}

export async function forgetPushDevice() {
  (await cookies()).delete(cookieName);
}
