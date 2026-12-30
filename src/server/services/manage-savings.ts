import { z } from "zod";
import { Prisma } from "@prisma/client";
import {
  createGoalSchema,
  deleteDepositSchema,
  depositSchema,
  goalVersionSchema,
  updateDepositSchema,
  updateGoalSchema,
} from "../../features/savings/schema";
import { InputError } from "../../lib/action-result";
import { dayKey, parseDay, todayKey } from "../../lib/calendar";
import { targetDateFromDuration } from "../../domain/savings";
import { userTransaction } from "../transaction";
import { availableFor, checkActiveLimit, openGoal } from "./saving-access";

const MAX_TARGET_YEARS = 10;

function checkTargetDate(targetOn: string, today: string) {
  if (targetOn <= today) throw new InputError("Tanggal target harus setelah hari ini.");
  if (targetOn > `${Number(today.slice(0, 4)) + MAX_TARGET_YEARS}${today.slice(4)}`)
    throw new InputError(`Tanggal target paling lama ${MAX_TARGET_YEARS} tahun dari sekarang.`);
}

// Tandai tercapai/belum sesuai total terkumpul setelah setoran berubah.
async function syncAchieved(tx: Prisma.TransactionClient, goalId: string) {
  const goal = await tx.savingGoal.findUniqueOrThrow({
    where: { id: goalId },
    select: { targetAmount: true, initialAmount: true, achievedAt: true },
  });
  const { _sum } = await tx.savingDeposit.aggregate({ where: { goalId }, _sum: { amount: true } });
  const saved = goal.initialAmount + (_sum.amount ?? 0);
  const achieved = saved >= goal.targetAmount;
  if (achieved !== (goal.achievedAt !== null))
    await tx.savingGoal.update({
      where: { id: goalId },
      data: { achievedAt: achieved ? new Date() : null, version: { increment: 1 } },
    });
  return { saved, achieved };
}

export async function createGoal(userId: string, data: z.infer<typeof createGoalSchema>) {
  const today = todayKey();
  const targetOn =
    data.mode === "tanggal"
      ? data.targetOn!
      : targetDateFromDuration(today, Number(data.durationAmount), data.durationUnit!);
  checkTargetDate(targetOn, today);
  return userTransaction(userId, async (tx) => {
    const existing = await tx.savingGoal.findUnique({
      where: { userId_requestKey: { userId, requestKey: data.requestKey } },
    });
    if (existing) return existing.id;
    await checkActiveLimit(tx, userId, "Selesaikan atau arsipkan salah satu dulu.");
    const goal = await tx.savingGoal.create({
      data: {
        userId,
        requestKey: data.requestKey,
        name: data.name,
        targetAmount: data.targetAmount,
        initialAmount: data.initialAmount,
        startsOn: parseDay(today),
        targetOn: parseDay(targetOn),
      },
    });
    return goal.id;
  });
}

export async function updateGoal(userId: string, data: z.infer<typeof updateGoalSchema>) {
  const today = todayKey();
  checkTargetDate(data.targetOn, today);
  return userTransaction(userId, async (tx) => {
    const result = await tx.savingGoal.updateMany({
      where: { id: data.id, userId, version: data.version, archivedAt: null },
      data: {
        name: data.name,
        targetAmount: data.targetAmount,
        targetOn: parseDay(data.targetOn),
        version: { increment: 1 },
      },
    });
    if (result.count !== 1) throw new InputError("Data berubah atau tidak ditemukan. Muat ulang halaman.");
    const goal = await tx.savingGoal.findUniqueOrThrow({ where: { id: data.id }, select: { initialAmount: true } });
    if (goal.initialAmount >= data.targetAmount)
      throw new InputError("Harga target harus lebih besar dari dana awal.");
    await syncAchieved(tx, data.id);
  });
}

export async function archiveGoal(userId: string, data: z.infer<typeof goalVersionSchema>, archived: boolean) {
  return userTransaction(userId, async (tx) => {
    if (!archived) await checkActiveLimit(tx, userId, "Arsipkan salah satu dulu.");
    const result = await tx.savingGoal.updateMany({
      where: { id: data.id, userId, version: data.version },
      data: { archivedAt: archived ? new Date() : null, inviteHash: null, inviteExpiresAt: null, version: { increment: 1 } },
    });
    if (result.count !== 1) throw new InputError("Data berubah atau tidak ditemukan. Muat ulang halaman.");
  });
}

export async function addDeposit(userId: string, data: z.infer<typeof depositSchema>) {
  const today = todayKey();
  if (data.savedOn > today) throw new InputError("Tanggal setoran tidak boleh melewati hari ini.");
  return userTransaction(userId, async (tx) => {
    const goal = await openGoal(tx, userId, data.goalId);
    if (!goal) throw new InputError("Target tabungan tidak ditemukan.");
    if (goal.archivedAt) throw new InputError("Target ini sudah diarsipkan.");
    if (data.savedOn < dayKey(goal.startsOn))
      throw new InputError("Tanggal setoran tidak boleh sebelum target dibuat.");
    const duplicate = await tx.savingDeposit.findUnique({
      where: { goalId_requestKey: { goalId: goal.id, requestKey: data.requestKey } },
    });
    if (duplicate) return syncAchieved(tx, goal.id);
    if (data.kind === "tarik" && data.amount > availableFor(goal, userId))
      throw new InputError(goal.members.length
        ? "Penarikan melebihi bagianmu di tabungan bersama ini."
        : "Penarikan melebihi dana yang terkumpul.");
    await tx.savingDeposit.create({
      data: {
        goalId: goal.id,
        userId,
        requestKey: data.requestKey,
        savedOn: parseDay(data.savedOn),
        amount: data.kind === "tarik" ? -data.amount : data.amount,
        note: data.note || null,
      },
    });
    return syncAchieved(tx, goal.id);
  });
}

// Setoran hanya bisa diubah oleh yang mencatatnya, termasuk di tabungan bersama.
async function openOwnDeposit(tx: Prisma.TransactionClient, userId: string, id: string) {
  const found = await tx.savingDeposit.findUnique({ where: { id }, select: { goalId: true } });
  const goal = found && (await openGoal(tx, userId, found.goalId));
  const deposit = goal?.deposits.find((item) => item.id === id && item.userId === userId);
  return goal && deposit ? { goal, deposit } : null;
}

export async function deleteDeposit(userId: string, data: z.infer<typeof deleteDepositSchema>) {
  return userTransaction(userId, async (tx) => {
    const own = await openOwnDeposit(tx, userId, data.id);
    if (!own) throw new InputError("Setoran tidak ditemukan. Muat ulang halaman.");
    if (own.deposit.amount > 0 && availableFor(own.goal, userId) - own.deposit.amount < 0)
      throw new InputError("Hapus penarikan terkait terlebih dahulu.");
    await tx.savingDeposit.delete({ where: { id: data.id } });
    return syncAchieved(tx, own.goal.id);
  });
}

// Ubah nominal aktual setoran (bukan penarikan), seperti nominal aktual target rutin.
export async function updateDeposit(userId: string, data: z.infer<typeof updateDepositSchema>) {
  return userTransaction(userId, async (tx) => {
    const own = await openOwnDeposit(tx, userId, data.id);
    if (!own || own.deposit.amount !== data.previousAmount)
      throw new InputError("Data berubah atau tidak ditemukan. Muat ulang halaman.");
    if (own.deposit.amount <= 0) throw new InputError("Hanya setoran yang bisa diubah nominalnya.");
    if (own.goal.archivedAt) throw new InputError("Target ini sudah diarsipkan.");
    if (availableFor(own.goal, userId) - own.deposit.amount + data.amount < 0)
      throw new InputError("Nominal ini membuat tabungan lebih kecil dari penarikan yang sudah dicatat.");
    const result = await tx.savingDeposit.updateMany({
      where: { id: data.id, amount: data.previousAmount },
      data: { amount: data.amount },
    });
    if (result.count !== 1) throw new InputError("Data berubah di tab lain. Muat ulang halaman lalu coba lagi.");
    return syncAchieved(tx, own.goal.id);
  });
}
