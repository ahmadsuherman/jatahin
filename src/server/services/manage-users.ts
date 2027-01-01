import { isAdminEmail } from "../../domain/announcements";
import { InputError } from "../../lib/action-result";
import { db } from "../db";

const missing = () => new InputError("Pengguna tidak ditemukan. Muat ulang halaman.");

export async function deactivateUser(id: string, reason: string, now = new Date()) {
  const user = await db.user.findUnique({ where: { id }, select: { email: true } });
  if (!user) throw missing();
  if (isAdminEmail(user.email, process.env.ADMIN_EMAIL)) throw new InputError("Akun admin tidak bisa dinonaktifkan.");
  // Waktu awal dipertahankan jika admin hanya memperbaiki alasannya.
  const updated = await db.user.updateMany({ where: { id, deactivatedAt: null }, data: { deactivatedAt: now, deactivatedReason: reason } });
  if (!updated.count) await db.user.updateMany({ where: { id, deactivatedAt: { not: null } }, data: { deactivatedReason: reason } });
}
export async function reactivateUser(id: string) {
  const { count } = await db.user.updateMany({ where: { id }, data: { deactivatedAt: null, deactivatedReason: null } });
  if (!count) throw missing();
}
