import { notFound } from "next/navigation";
import { isAdminEmail } from "@/domain/announcements";
import { InputError } from "@/lib/action-result";
import { actionUser, requireUser } from "./require-user";

/** Email berasal dari akun Google terverifikasi dan diperbarui setiap kali masuk. */
export const isAdmin = (user: { email: string }) => isAdminEmail(user.email, process.env.ADMIN_EMAIL);

/** Akun lain mendapat halaman tidak ditemukan, sehingga keberadaan halaman admin tidak terlihat. */
export async function requireAdmin() {
  const user = await requireUser();
  if (!isAdmin(user)) notFound();
  return user;
}
export async function actionAdmin() {
  const user = await actionUser();
  if (!isAdmin(user)) throw new InputError("Akun ini tidak memiliki akses.");
  return user;
}
