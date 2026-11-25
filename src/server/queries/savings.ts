import { cache } from "react";
import { db } from "../db";
import { dayKey, todayKey } from "@/lib/calendar";
import { evaluateGoal, reservedForCycle, savedInCycle } from "@/domain/savings";

// cache(): Beranda, Hari ini, dan layout bisa memanggilnya dalam satu request.
export const savingsOverview = cache(async (userId: string) => {
  const today = todayKey();
  const rows = await db.savingGoal.findMany({
    where: { userId },
    orderBy: [{ targetOn: "asc" }, { createdAt: "asc" }],
    include: { deposits: { orderBy: [{ savedOn: "desc" }, { createdAt: "desc" }] } },
  });
  const goals = rows.map((row) => {
    const input = {
      targetAmount: row.targetAmount,
      initialAmount: row.initialAmount,
      startsOn: dayKey(row.startsOn),
      targetOn: dayKey(row.targetOn),
      deposits: row.deposits.map((deposit) => ({ savedOn: dayKey(deposit.savedOn), amount: deposit.amount })),
    };
    return {
      id: row.id,
      name: row.name,
      version: row.version,
      archived: row.archivedAt !== null,
      achievedAt: row.achievedAt,
      deposits: row.deposits.map((deposit) => ({
        id: deposit.id,
        savedOn: dayKey(deposit.savedOn),
        amount: deposit.amount,
        note: deposit.note,
      })),
      input,
      evaluation: evaluateGoal(input, today),
    };
  });
  const active = goals.filter((goal) => !goal.archived && goal.evaluation.status !== "tercapai");
  return {
    today,
    goals,
    active,
    achieved: goals.filter((goal) => !goal.archived && goal.evaluation.status === "tercapai"),
    archived: goals.filter((goal) => goal.archived),
    totalSaved: goals.filter((goal) => !goal.archived).reduce((total, goal) => total + goal.evaluation.saved, 0),
    perDayTotal: active.reduce((total, goal) => total + goal.evaluation.dueToday, 0),
  };
});

export type SavingsOverview = Awaited<ReturnType<typeof savingsOverview>>;
export type SavingGoalView = SavingsOverview["goals"][number];

// Bagian tabungan untuk satu periode jatah: setoran yang sudah terjadi di
// periode itu dan jatah nabung yang disisihkan untuk sisa harinya.
export function cycleSavings(overview: SavingsOverview, cycle: { startsOn: Date; endsOn: Date }) {
  const range = { startsOn: dayKey(cycle.startsOn), endsOn: dayKey(cycle.endsOn) };
  // Setoran target yang diarsipkan tetap keluar dari saldo periode itu.
  return {
    saved: overview.goals.reduce((total, goal) => total + savedInCycle(goal.input.deposits, range), 0),
    reserved: overview.active.reduce((total, goal) => total + reservedForCycle(goal.input, range, overview.today), 0),
  };
}

// Baris checklist "Nabung hari ini" untuk target aktif.
// Target yang tercapai hari ini tetap tampil agar nominalnya masih bisa diubah.
export function savingsChecklist(overview: SavingsOverview) {
  return overview.goals
    .filter((goal) => !goal.archived && (goal.evaluation.status !== "tercapai" || goal.evaluation.savedToday > 0))
    .filter((goal) => goal.evaluation.dueToday > 0 || goal.evaluation.savedToday > 0)
    .map((goal) => {
      const last = goal.deposits.find((deposit) => deposit.savedOn === overview.today && deposit.amount > 0);
      return {
      id: goal.id,
      name: goal.name,
      dueToday: goal.evaluation.dueToday,
      savedToday: goal.evaluation.savedToday,
      doneToday: goal.evaluation.doneToday,
      lastDepositId: last?.id ?? null,
      lastDepositAmount: last?.amount ?? 0,
      };
    });
}

// Semua setoran/penarikan dengan nama targetnya, untuk Riwayat dan kalender.
export function savingEntries(overview: SavingsOverview, range?: { startsOn: string; endsOn: string }) {
  return overview.goals
    .flatMap((goal) =>
      goal.deposits.map((deposit) => ({
        id: deposit.id,
        goalId: goal.id,
        goalName: goal.name,
        savedOn: deposit.savedOn,
        amount: deposit.amount,
        note: deposit.note,
      })),
    )
    .filter((entry) => !range || (entry.savedOn >= range.startsOn && entry.savedOn < range.endsOn))
    .sort((a, b) => b.savedOn.localeCompare(a.savedOn));
}
