import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { db } from "./db";
import { authIsConfigured } from "@/lib/env";
import { InputError } from "@/lib/action-result";
export async function requireUser() {
  if (!authIsConfigured()) redirect("/masuk");
  const session = await auth();
  if (!session?.user.id) redirect("/masuk");
  const user = await db.user.findUnique({ where: { id: session.user.id } });
  if (!user) redirect("/masuk");
  return user;
}
export async function actionUser() {
  if (!authIsConfigured())
    throw new InputError("Masuk belum tersedia. Coba lagi nanti.");
  const session = await auth();
  if (!session?.user.id)
    throw new InputError("Sesi berakhir. Silakan masuk kembali.");
  const user = await db.user.findUnique({ where: { id: session.user.id } });
  if (!user) throw new InputError("Sesi berakhir. Silakan masuk kembali.");
  return user;
}
