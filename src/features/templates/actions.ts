"use server";
import { templateSchema } from "./schema";
import { validated, idSchema } from "@/lib/validation";
import {
  actionError,
  InputError,
  type ActionResult,
} from "@/lib/action-result";
import { actionUser } from "@/server/require-user";
import { userTransaction } from "@/server/transaction";
import { refreshTemplates } from "@/server/revalidate";
import { parseDay, todayKey } from "@/lib/calendar";
import { db } from "@/server/db";
export async function saveTemplateAction(
  _previous: ActionResult,
  form: FormData,
): Promise<ActionResult> {
  try {
    const data = validated(templateSchema, {
      ...Object.fromEntries(form),
      days: form.getAll("days"),
    });
    const user = await actionUser();
    await userTransaction(user.id, async (tx) => {
      const fields = {
        name: data.name,
        plannedAmount: data.plannedAmount,
        activeDaysMask: data.days.reduce((mask, day) => mask | Number(day), 0),
        sortOrder: data.sortOrder,
      };
      if (data.id) {
        const result = await tx.planTemplate.updateMany({
          where: { id: data.id, userId: user.id, archivedAt: null },
          data: fields,
        });
        if (!result.count) throw new InputError("Template tidak ditemukan.");
      } else {
        const count = await tx.planTemplate.count({
          where: { userId: user.id, archivedAt: null },
        });
        if (count >= 100) throw new InputError("Maksimal 100 template aktif.");
        await tx.planTemplate.create({ data: { ...fields, userId: user.id } });
      }
    });
    refreshTemplates();
    const today = parseDay(todayKey());
    const emptyCycle = await db.cycle.findFirst({
      where: {
        userId: user.id,
        startsOn: { lte: today },
        endsOn: { gt: today },
        dailyTargets: { none: {} },
      },
      select: { id: true },
    });
    return {
      status: "success",
      message: emptyCycle
        ? "Rutinitas tersimpan. Tambahkan kebutuhan lainnya, lalu pilih Terapkan ke cycle ini."
        : "Template tersimpan. Berlaku mulai cycle berikutnya.",
    };
  } catch (error) {
    return actionError(error);
  }
}
export async function archiveTemplateAction(
  _previous: ActionResult,
  form: FormData,
): Promise<ActionResult> {
  try {
    const id = validated(idSchema, form.get("id"));
    const user = await actionUser();
    await userTransaction(user.id, async (tx) => {
      const result = await tx.planTemplate.updateMany({
        where: { id, userId: user.id, archivedAt: null },
        data: { archivedAt: new Date() },
      });
      if (!result.count) throw new InputError("Template tidak ditemukan.");
    });
    refreshTemplates();
    return {
      status: "success",
      message: "Template diarsipkan. Target yang sudah dibuat tetap tersedia.",
    };
  } catch (error) {
    return actionError(error);
  }
}
