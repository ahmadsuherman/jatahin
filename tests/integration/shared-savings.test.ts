import { after, test } from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { db } from "../../src/server/db";
import { todayKey } from "../../src/lib/calendar";
import { addDeposit, archiveGoal, createGoal, deleteDeposit, updateDeposit, updateGoal } from "../../src/server/services/manage-savings";
import { acceptInvite, cancelInvite, createInvite, findInvite, removeMember } from "../../src/server/services/share-savings";

const url = process.env.DATABASE_URL;
if (!url || new URL(url).pathname !== "/jatahku_test") throw new Error("Gunakan database terpisah bernama jatahku_test.");
const users: string[] = [];
const today = todayKey();
async function account(name: string) {
  const user = await db.user.create({ data: { googleSubject: `shared-${randomUUID()}`, email: "shared@example.invalid", name } });
  users.push(user.id);
  return user.id;
}
const goalFor = (userId: string, name = "Liburan") => createGoal(userId, {
  requestKey: randomUUID(), name, targetAmount: 1_000_000, initialAmount: 100_000, mode: "durasi", durationAmount: "3", durationUnit: "bulan",
});
const deposit = (userId: string, goalId: string, amount: number, kind: "setor" | "tarik" = "setor") =>
  addDeposit(userId, { goalId, requestKey: randomUUID(), kind, amount, savedOn: today, note: "" });
after(async () => {
  await db.savingGoal.deleteMany({ where: { userId: { in: users } } });
  await db.user.deleteMany({ where: { id: { in: users } } });
  await db.$disconnect();
});

test("undangan sekali pakai; bukan anggota tidak punya akses", async () => {
  const [owner, friend, stranger] = await Promise.all(["Ani", "Budi", "Citra"].map(account));
  const goalId = await goalFor(owner);
  await assert.rejects(deposit(friend, goalId, 1_000), /tidak ditemukan/);
  await assert.rejects(createInvite(friend, goalId), /tidak ditemukan/);
  const token = await createInvite(owner, goalId);
  assert.notEqual((await db.savingGoal.findUniqueOrThrow({ where: { id: goalId } })).inviteHash, token);
  assert.equal((await findInvite(token))?.id, goalId);
  await assert.rejects(acceptInvite(owner, token), /tabunganmu sendiri/);
  const joined = await Promise.allSettled([acceptInvite(friend, token), acceptInvite(stranger, token)]);
  assert.equal(joined.filter((result) => result.status === "fulfilled").length, 1);
  assert.equal(await findInvite(token), null);
  assert.equal(await db.savingMember.count({ where: { goalId } }), 1);
});

test("undangan kedaluwarsa, dibatalkan, diganti, atau target diarsipkan tidak berlaku", async () => {
  const [owner, friend] = await Promise.all(["Ani", "Budi"].map(account));
  const goalId = await goalFor(owner);
  const old = await createInvite(owner, goalId, new Date(Date.now() - 8 * 86_400_000));
  await assert.rejects(acceptInvite(friend, old), /kedaluwarsa/);
  const replaced = await createInvite(owner, goalId);
  const canceled = await createInvite(owner, goalId);
  assert.equal(await findInvite(replaced), null);
  await assert.rejects(cancelInvite(friend, goalId), /tidak ditemukan/);
  await cancelInvite(owner, goalId);
  await assert.rejects(acceptInvite(friend, canceled), /dibatalkan/);
  const archived = await createInvite(owner, goalId);
  const { version } = await db.savingGoal.findUniqueOrThrow({ where: { id: goalId } });
  await archiveGoal(owner, { id: goalId, version }, true);
  assert.equal(await findInvite(archived), null);
});

test("anggota hanya mengatur setorannya sendiri dan menarik bagiannya", async () => {
  const [owner, friend] = await Promise.all(["Ani", "Budi"].map(account));
  const goalId = await goalFor(owner);
  await acceptInvite(friend, await createInvite(owner, goalId));
  await Promise.all([deposit(owner, goalId, 50_000), deposit(friend, goalId, 30_000)]);
  const rows = await db.savingDeposit.findMany({ where: { goalId } });
  const own = rows.find((row) => row.userId === owner)!, other = rows.find((row) => row.userId === friend)!;
  await assert.rejects(deleteDeposit(friend, { id: own.id }), /tidak ditemukan/);
  await assert.rejects(deleteDeposit(owner, { id: other.id }), /tidak ditemukan/);
  await assert.rejects(updateDeposit(owner, { id: other.id, previousAmount: 30_000, amount: 1 }), /tidak ditemukan/);
  await assert.rejects(deposit(friend, goalId, 30_001, "tarik"), /bagianmu/);
  await assert.rejects(deposit(owner, goalId, 150_001, "tarik"), /bagianmu/);
  await deposit(friend, goalId, 10_000, "tarik");
  await assert.rejects(deleteDeposit(friend, { id: other.id }), /penarikan terkait/);
  const { version, targetOn } = await db.savingGoal.findUniqueOrThrow({ where: { id: goalId } });
  const change = { id: goalId, version, name: "Diubah", targetAmount: 900_000, targetOn: targetOn.toISOString().slice(0, 10) };
  await assert.rejects(updateGoal(friend, change), /tidak ditemukan/);
  await assert.rejects(archiveGoal(friend, { id: goalId, version }, true), /tidak ditemukan/);
  await updateGoal(owner, change);
});

test("keluar, dikeluarkan, dan bergabung lagi menjaga setoran", async () => {
  const [owner, friend, other] = await Promise.all(["Ani", "Budi", "Citra"].map(account));
  const goalId = await goalFor(owner);
  await acceptInvite(friend, await createInvite(owner, goalId));
  await acceptInvite(other, await createInvite(owner, goalId));
  await deposit(friend, goalId, 30_000);
  await assert.rejects(removeMember(other, goalId, friend), /tidak ditemukan/);
  await assert.rejects(removeMember(owner, goalId, owner), /tidak ditemukan/);
  await removeMember(friend, goalId, friend);
  await removeMember(owner, goalId, other);
  await assert.rejects(deposit(friend, goalId, 1_000), /tidak ditemukan/);
  assert.equal((await db.savingDeposit.aggregate({ where: { goalId }, _sum: { amount: true } }))._sum.amount, 30_000);
  await acceptInvite(friend, await createInvite(owner, goalId));
  await deposit(friend, goalId, 30_000, "tarik");
});

test("paling banyak lima orang per tabungan dan lima target aktif per orang", async () => {
  const [owner, friend, ...rest] = await Promise.all(["A", "B", "C", "D", "E", "F"].map(account));
  const goalId = await goalFor(owner);
  for (let index = 0; index < 5; index++) await goalFor(friend, `Target ${index}`);
  const token = await createInvite(owner, goalId);
  await assert.rejects(acceptInvite(friend, token), /Maksimal 5 target aktif/);
  assert.ok(await findInvite(token), "undangan tidak hangus jika gagal bergabung");
  await acceptInvite(rest[0], token);
  for (const person of rest.slice(1)) await acceptInvite(person, await createInvite(owner, goalId));
  assert.equal(await db.savingMember.count({ where: { goalId, leftAt: null } }), 4);
  await assert.rejects(createInvite(owner, goalId), /paling banyak 5 orang/);
});
