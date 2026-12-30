import { createHash, randomBytes } from "node:crypto";
import { InputError } from "../../lib/action-result";
import { DAY_MS } from "../../lib/calendar";
import { INVITE_DAYS, MAX_SAVERS } from "../../domain/savings";
import { db } from "../db";
import { userTransaction } from "../transaction";
import { checkActiveLimit, openGoal } from "./saving-access";

const hashInvite = (token: string) => createHash("sha256").update(token).digest("hex");
const invalidInvite = () => new InputError("Undangan ini sudah dipakai, dibatalkan, atau kedaluwarsa. Minta tautan baru ke temanmu.");
const missing = () => new InputError("Target tabungan tidak ditemukan. Muat ulang halaman.");
const full = () => new InputError(`Tabungan bersama paling banyak ${MAX_SAVERS} orang.`);

/** Satu tautan untuk satu orang. Tautan baru menggantikan yang belum dipakai. */
export async function createInvite(userId: string, goalId: string, now = new Date()) {
  const token = randomBytes(24).toString("base64url");
  await userTransaction(userId, async (tx) => {
    const goal = await openGoal(tx, userId, goalId);
    if (!goal || goal.userId !== userId) throw missing();
    if (goal.archivedAt) throw new InputError("Target ini sudah diarsipkan.");
    if (goal.members.length + 1 >= MAX_SAVERS) throw full();
    await tx.savingGoal.update({
      where: { id: goalId },
      data: { inviteHash: hashInvite(token), inviteExpiresAt: new Date(now.getTime() + INVITE_DAYS * DAY_MS) },
    });
  });
  return token;
}

export async function cancelInvite(userId: string, goalId: string) {
  const { count } = await db.savingGoal.updateMany({
    where: { id: goalId, userId }, data: { inviteHash: null, inviteExpiresAt: null },
  });
  if (!count) throw missing();
}

const openInvite = (token: string, now: Date) => ({
  inviteHash: hashInvite(token), inviteExpiresAt: { gt: now }, archivedAt: null,
});

export function findInvite(token: string, now = new Date()) {
  return db.savingGoal.findFirst({
    where: openInvite(token, now),
    select: {
      id: true, userId: true, name: true, targetAmount: true, targetOn: true,
      user: { select: { name: true } },
      members: { where: { leftAt: null }, select: { userId: true } },
    },
  });
}

export async function acceptInvite(userId: string, token: string, now = new Date()) {
  return userTransaction(userId, async (tx) => {
    const invite = await tx.savingGoal.findFirst({ where: openInvite(token, now), select: { id: true, userId: true } });
    if (!invite) throw invalidInvite();
    if (invite.userId === userId) throw new InputError("Ini undangan dari tabunganmu sendiri. Kirim tautannya ke temanmu.");
    // Memakai tautan sekaligus mengunci target, jadi hanya satu orang yang berhasil.
    const { count } = await tx.savingGoal.updateMany({
      where: { id: invite.id, ...openInvite(token, now) }, data: { inviteHash: null, inviteExpiresAt: null },
    });
    if (!count) throw invalidInvite();
    const members = await tx.savingMember.findMany({ where: { goalId: invite.id, leftAt: null }, select: { userId: true } });
    if (members.some((member) => member.userId === userId)) throw new InputError("Kamu sudah ikut tabungan ini.");
    if (members.length + 1 >= MAX_SAVERS) throw full();
    await checkActiveLimit(tx, userId, "Selesaikan atau arsipkan salah satu dulu, lalu buka undangan ini lagi.");
    await tx.savingMember.upsert({
      where: { goalId_userId: { goalId: invite.id, userId } },
      create: { goalId: invite.id, userId, joinedAt: now },
      update: { joinedAt: now, leftAt: null },
    });
    return invite.id;
  });
}

/** Anggota keluar sendiri, atau dikeluarkan oleh pemilik. Setorannya tetap tercatat. */
export async function removeMember(userId: string, goalId: string, memberId: string) {
  await userTransaction(userId, async (tx) => {
    const goal = await openGoal(tx, userId, goalId);
    if (!goal || (userId !== memberId && goal.userId !== userId)) throw missing();
    const { count } = await tx.savingMember.updateMany({
      where: { goalId, userId: memberId, leftAt: null }, data: { leftAt: new Date() },
    });
    if (!count) throw new InputError("Anggota tidak ditemukan. Muat ulang halaman.");
  });
}
