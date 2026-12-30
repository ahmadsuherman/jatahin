import { cache } from "react";
import { db } from "../db";
import { dayKey, todayKey } from "@/lib/calendar";
import { evaluateGoal, ownDeposits, reservedForCycle, savedInCycle } from "@/domain/savings";

// cache(): Beranda, Hari ini, dan layout bisa memanggilnya dalam satu request.
export const savingsOverview = cache(async (userId: string) => {
  const today = todayKey();
  const rows = await db.savingGoal.findMany({
    // Yang sudah ditinggalkan tetap dibaca, karena setorannya masih bagian dari periode lama.
    where: { OR: [{ userId }, { members: { some: { userId } } }] },
    orderBy: [{ targetOn: "asc" }, { createdAt: "asc" }],
    include: {
      user: { select: { name: true } },
      members: { orderBy: { joinedAt: "asc" }, include: { user: { select: { name: true } } } },
      deposits: { orderBy: [{ savedOn: "desc" }, { createdAt: "desc" }] },
    },
  });
  const all = rows.map((row) => {
    const owner = row.userId === userId;
    const joined = row.members.filter((member) => member.leftAt === null);
    const names = new Map([[row.userId, row.user.name], ...row.members.map((member) => [member.userId, member.user.name] as const)]);
    // Setoran tanpa nama di target yang belum pernah dibagikan pasti milik pemiliknya.
    const isMine = (deposit: { userId: string | null }) =>
      deposit.userId === userId || (deposit.userId === null && owner && row.members.length === 0);
    const plain = (deposits: typeof row.deposits) =>
      deposits.map((deposit) => ({ savedOn: dayKey(deposit.savedOn), amount: deposit.amount }));
    const mine = row.deposits.filter(isMine);
    const people = [row.userId, ...joined.map((member) => member.userId)].map((id) => ({
      id,
      name: names.get(id) ?? "Tanpa nama",
      owner: id === row.userId,
      me: id === userId,
      contributed: (id === row.userId ? row.initialAmount : 0) +
        row.deposits.reduce((total, deposit) => (deposit.userId === id ? total + deposit.amount : total), 0),
    }));
    const input = {
      targetAmount: row.targetAmount,
      initialAmount: row.initialAmount,
      startsOn: dayKey(row.startsOn),
      targetOn: dayKey(row.targetOn),
      deposits: plain(row.deposits),
      // Tetap dihitung bersama jika ada setoran orang lain, walau mereka sudah keluar.
      ...(people.length > 1 || mine.length !== row.deposits.length
        ? { share: { people: people.length, deposits: plain(mine) } }
        : {}),
    };
    return {
      id: row.id,
      name: row.name,
      version: row.version,
      archived: row.archivedAt !== null,
      achievedAt: row.achievedAt,
      owner,
      left: !owner && !joined.some((member) => member.userId === userId),
      people,
      inviteUntil: owner && row.inviteHash && row.inviteExpiresAt && row.inviteExpiresAt > new Date() ? row.inviteExpiresAt : null,
      mySaved: (owner ? row.initialAmount : 0) + mine.reduce((total, deposit) => total + deposit.amount, 0),
      deposits: row.deposits.map((deposit) => ({
        id: deposit.id,
        savedOn: dayKey(deposit.savedOn),
        amount: deposit.amount,
        note: deposit.note,
        mine: isMine(deposit),
        author: deposit.userId ? (names.get(deposit.userId) ?? "Tanpa nama") : "Mantan anggota",
      })),
      input,
      evaluation: evaluateGoal(input, today),
    };
  });
  const goals = all.filter((goal) => !goal.left);
  const active = goals.filter((goal) => !goal.archived && goal.evaluation.status !== "tercapai");
  return {
    today,
    goals,
    left: all.filter((goal) => goal.left),
    active,
    achieved: goals.filter((goal) => !goal.archived && goal.evaluation.status === "tercapai"),
    archived: goals.filter((goal) => goal.archived),
    totalSaved: goals.filter((goal) => !goal.archived).reduce((total, goal) => total + goal.mySaved, 0),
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
    saved: [...overview.goals, ...overview.left].reduce((total, goal) => total + savedInCycle(ownDeposits(goal.input), range), 0),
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
      const last = goal.deposits.find((deposit) => deposit.mine && deposit.savedOn === overview.today && deposit.amount > 0);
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

// Setoran/penarikan milik pengguna dengan nama targetnya, untuk Riwayat dan kalender.
export function savingEntries(overview: SavingsOverview, range?: { startsOn: string; endsOn: string }) {
  return [...overview.goals, ...overview.left]
    .flatMap((goal) =>
      goal.deposits.filter((deposit) => deposit.mine).map((deposit) => ({
        id: deposit.id,
        href: goal.left ? "/tabungan" : `/tabungan/${goal.id}`,
        goalName: goal.name,
        savedOn: deposit.savedOn,
        amount: deposit.amount,
        note: deposit.note,
      })),
    )
    .filter((entry) => !range || (entry.savedOn >= range.startsOn && entry.savedOn < range.endsOn))
    .sort((a, b) => b.savedOn.localeCompare(a.savedOn));
}
