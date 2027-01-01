import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { db } from "./db";
import { authIsConfigured } from "@/lib/env";
import { InputError } from "@/lib/action-result";

export const deactivatedPath = "/akun-nonaktif";
const TOUCH_MS = 3_600_000;

export async function sessionUser() {
  const session = authIsConfigured() ? await auth() : null;
  return session?.user.id ? db.user.findUnique({ where: { id: session.user.id } }) : null;
}
/** Mencatat kapan akun terakhir dipakai, paling sering sekali per jam. Kegagalannya tidak mengganggu halaman. */
async function touch({ id, lastActiveAt }: { id: string; lastActiveAt: Date }) {
  const now = new Date(), before = new Date(now.getTime() - TOUCH_MS);
  if (lastActiveAt >= before) return;
  await db.user.updateMany({ where: { id, lastActiveAt: { lt: before } }, data: { lastActiveAt: now } })
    .catch((error) => console.error("Waktu aktif gagal dicatat", error instanceof Error ? error.name : "UnknownError"));
}
export async function requireUser() {
  const user = await sessionUser();
  if (!user) redirect("/masuk");
  if (user.deactivatedAt) redirect(deactivatedPath);
  await touch(user);
  return user;
}
export async function actionUser() {
  if (!authIsConfigured())
    throw new InputError("Masuk belum tersedia. Coba lagi nanti.");
  const user = await sessionUser();
  if (!user) throw new InputError("Sesi berakhir. Silakan masuk kembali.");
  if (user.deactivatedAt) throw new InputError("Akunmu sedang dinonaktifkan. Muat ulang halaman untuk melihat alasannya.");
  await touch(user);
  return user;
}
