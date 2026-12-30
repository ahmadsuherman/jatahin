import type { z } from "zod";
import type { eventSchema } from "@/features/events/schema";
import { parseDay } from "@/lib/calendar";
import { InputError } from "@/lib/action-result";
import { db } from "../db";

const missing = () => new InputError("Hiasan tidak ditemukan. Muat ulang halaman.");

export async function saveEvent({ id, startsOn, endsOn, ...values }: z.infer<typeof eventSchema>) {
  const data = { ...values, startsOn: parseDay(startsOn), endsOn: parseDay(endsOn) };
  if (!id) return void (await db.festiveEvent.create({ data }));
  if (!(await db.festiveEvent.updateMany({ where: { id }, data })).count) throw missing();
}
export async function publishEvent(id: string, published: boolean) {
  if (!(await db.festiveEvent.updateMany({ where: { id }, data: { published } })).count) throw missing();
}
export async function deleteEvent(id: string) {
  if (!(await db.festiveEvent.deleteMany({ where: { id } })).count) throw missing();
}
