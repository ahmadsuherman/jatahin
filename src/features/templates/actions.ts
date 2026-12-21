"use server";
import { templateSchema, reorderTemplatesSchema } from "./schema";
import { reorderTemplates } from "@/server/services/reorder-templates";
import { validated, idSchema } from "@/lib/validation";
import {
  actionError,
  InputError,
  type ActionResult,
} from "@/lib/action-result";
import { actionUser } from "@/server/require-user";
import { userTransaction } from "@/server/transaction";
import { refreshBudget, refreshTemplates } from "@/server/revalidate";
import { displayDay, parseDay, todayKey } from "@/lib/calendar";
import { db } from "@/server/db";
import { maskFromMonthDays } from "@/domain/routine-schedule";
import { syncTemplateToRunningCycle } from "@/server/services/sync-template-to-cycle";
export async function saveTemplateAction(
  _previous: ActionResult,
  form: FormData,
): Promise<ActionResult> {
  try {
    const data = validated(templateSchema, {
      ...Object.fromEntries(form),
      days: form.getAll("days"),
      monthDays: form.getAll("monthDays"),
    });
    const user = await actionUser();
    const todayDay = todayKey();
    let entityId = data.id || "";
    const applied = await userTransaction(user.id, async (tx) => {
      const monthly = data.schedule === "monthly";
      const fields = {
        name: data.name,
        plannedAmount: data.plannedAmount,
        activeDaysMask: monthly ? 0 : data.days.reduce((mask, day) => mask | Number(day), 0),
        monthDaysMask: monthly ? maskFromMonthDays(data.monthDays.map(Number)) : 0,
      };
      if (data.id) {
        const result = await tx.planTemplate.updateMany({
          where: { id: data.id, userId: user.id, archivedAt: null },
          data: fields,
        });
        if (!result.count) throw new InputError("Pengeluaran rutin tidak ditemukan.");
      } else {
        const count = await tx.planTemplate.count({
          where: { userId: user.id, archivedAt: null },
        });
        if (count >= 100) throw new InputError("Maksimal 100 pengeluaran rutin aktif.");
        const last = await tx.planTemplate.aggregate({
          where: { userId: user.id, archivedAt: null },
          _max: { sortOrder: true },
        });
        const template = await tx.planTemplate.create({
          data: { ...fields, userId: user.id, sortOrder: (last._max.sortOrder ?? -1) + 1 },
        });
        entityId = template.id;
      }
      return data.applyToCycle ? syncTemplateToRunningCycle(tx, user.id, entityId, todayDay) : null;
    }, () => ({eventType:data.id ? "routine_updated" : "routine_created",entityType:"routine",entityId}));
    if (applied) {
      refreshBudget();
      return {
        status: "success",
        message: applied.count
          ? `Pengeluaran rutin tersimpan dan masuk ke periode jatah ini: ${applied.count} target mulai hari ini sampai ${displayDay(new Date(applied.endsOn.getTime() - 86_400_000))}.`
          : "Pengeluaran rutin tersimpan. Jadwalnya tidak jatuh di sisa periode jatah ini, jadi dipakai mulai periode berikutnya.",
      };
    }
    refreshTemplates();
    const today = parseDay(todayDay);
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
        ? "Pengeluaran rutin tersimpan. Tambahkan kebutuhan lainnya, lalu pilih Terapkan ke periode jatah ini."
        : "Pengeluaran rutin tersimpan. Dipakai saat daftar harian berikutnya dibuat.",
    };
  } catch (error) {
    return actionError(error);
  }
}

export async function reorderTemplatesAction(
  _previous: ActionResult,
  form: FormData,
): Promise<ActionResult> {
  try {
    const data = validated(reorderTemplatesSchema, {
      ...Object.fromEntries(form),
      ids: form.getAll("ids"),
    });
    const user = await actionUser();
    await reorderTemplates(user.id, data.ids);
    refreshTemplates();
    return { status: "success", message: "Urutan pengeluaran tersimpan." };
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
      if (!result.count) throw new InputError("Pengeluaran rutin tidak ditemukan.");
    }, () => ({eventType:"routine_archived",entityType:"routine",entityId:id}));
    refreshTemplates();
    return {
      status: "success",
      message: "Pengeluaran rutin diarsipkan. Target yang sudah dibuat tetap tersedia.",
    };
  } catch (error) {
    return actionError(error);
  }
}
