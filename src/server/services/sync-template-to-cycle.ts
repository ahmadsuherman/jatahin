import type { Prisma } from "@prisma/client";
import { dayKey, parseDay } from "../../lib/calendar";
import { generateTargetsFrom } from "../../domain/generate-remaining-targets";

// Terapkan satu pengeluaran rutin ke periode jatah yang sedang berjalan, mulai
// hari ini. Target yang belum dicentang mulai hari ini disusun ulang sesuai
// nama, nominal, dan jadwal terbaru; yang sudah dicentang serta tanggal yang
// sudah lewat tidak berubah. Periode tanpa target memakai alur Terapkan biasa.
export async function syncTemplateToRunningCycle(
  tx: Prisma.TransactionClient,
  userId: string,
  templateId: string,
  today: string,
) {
  const date = parseDay(today);
  const cycle = await tx.cycle.findFirst({
    where: { userId, startsOn: { lte: date }, endsOn: { gt: date }, dailyTargets: { some: {} } },
    select: { id: true, startsOn: true, endsOn: true },
  });
  if (!cycle) return null;
  const template = await tx.planTemplate.findFirst({ where: { id: templateId, userId, archivedAt: null } });
  if (!template) return null;
  await tx.dailyTarget.deleteMany({
    where: { cycleId: cycle.id, templateId, paidAt: null, targetOn: { gte: date } },
  });
  const targets = generateTargetsFrom(dayKey(cycle.startsOn), dayKey(cycle.endsOn), today, [template]);
  const created = targets.length
    ? await tx.dailyTarget.createMany({
        data: targets.map((target) => ({ ...target, cycleId: cycle.id })),
        skipDuplicates: true,
      })
    : { count: 0 };
  return { count: created.count, endsOn: cycle.endsOn };
}
