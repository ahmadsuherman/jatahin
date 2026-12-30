import type { z } from "zod";
import type { announcementSchema } from "@/features/announcements/schema";
import { InputError } from "@/lib/action-result";
import { db } from "../db";

const missing = () => new InputError("Pengumuman tidak ditemukan. Muat ulang halaman.");

export async function saveAnnouncement({ id, tone, ...data }: z.infer<typeof announcementSchema>) {
  const values = { ...data, urgent: tone === "penting" };
  if (!id) return void (await db.announcement.create({ data: values }));
  const current = await db.announcement.findUnique({ where: { id }, select: { text: true, urgent: true } });
  if (!current) throw missing();
  const changed = current.text !== values.text || current.urgent !== values.urgent;
  await db.announcement.update({ where: { id }, data: { ...values, ...(changed && { revision: { increment: 1 } }) } });
}
export async function publishAnnouncement(id: string, published: boolean) {
  if (!(await db.announcement.updateMany({ where: { id }, data: { published } })).count) throw missing();
}
export async function deleteAnnouncement(id: string) {
  if (!(await db.announcement.deleteMany({ where: { id } })).count) throw missing();
}
