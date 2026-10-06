import { after, before, test } from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { db } from "../../src/server/db";
import { reorderTemplates } from "../../src/server/services/reorder-templates";
import { createCycle } from "../../src/server/services/create-cycle";
import { parseDay, todayKey, DAY_MS } from "../../src/lib/calendar";

const url = process.env.DATABASE_URL;
if (!url || new URL(url).pathname !== "/jatahku_test") throw new Error("Gunakan database terpisah bernama jatahku_test.");
const prefix = `template-order-test-${randomUUID()}`;
let owner: string, other: string, ids: string[], foreign: string, archived: string;

before(async () => {
  owner = (await db.user.create({ data: { googleSubject: `${prefix}-owner`, email: "order@example.invalid", paydayDay: 25 } })).id;
  other = (await db.user.create({ data: { googleSubject: `${prefix}-other`, email: "other@example.invalid" } })).id;
  ids = [];
  for (const [sortOrder, name] of ["Sarapan", "Makan siang", "Transportasi"].entries()) {
    ids.push((await db.planTemplate.create({ data: { userId: owner, name, sortOrder, plannedAmount: 15000, activeDaysMask: 127 } })).id);
  }
  foreign = (await db.planTemplate.create({ data: { userId: other, name: "Milik akun lain", plannedAmount: 10000, activeDaysMask: 127 } })).id;
  archived = (await db.planTemplate.create({ data: { userId: owner, name: "Diarsipkan", plannedAmount: 10000, activeDaysMask: 127, archivedAt: new Date() } })).id;
});

after(async () => {
  const users = [owner, other].filter(Boolean);
  await db.dailyTarget.deleteMany({ where: { cycle: { userId: { in: users } } } });
  await db.cycle.deleteMany({ where: { userId: { in: users } } });
  await db.planTemplate.deleteMany({ where: { userId: { in: users } } });
  await db.user.deleteMany({ where: { googleSubject: { startsWith: prefix } } });
  await db.$disconnect();
});

const currentOrder = async () => (await db.planTemplate.findMany({ where: { userId: owner, archivedAt: null }, orderBy: { sortOrder: "asc" } })).map((item) => item.id);

test("urutan menolak item asing, arsip, duplikat, dan daftar tidak lengkap tanpa perubahan sebagian", async () => {
  for (const invalid of [[ids[0], ids[1], foreign], [ids[0], ids[1], archived], [ids[0], ids[0], ids[2]], ids.slice(1), []]) {
    await assert.rejects(reorderTemplates(owner, invalid), /Daftar pengeluaran berubah/);
    assert.deepEqual(await currentOrder(), ids);
  }
  assert.equal((await db.planTemplate.findUniqueOrThrow({ where: { id: foreign } })).sortOrder, 0);
});

test("urutan baru berlaku pada periode baru dan tidak mengubah snapshot periode sebelumnya", async () => {
  const today = todayKey();
  const previous = await createCycle(owner, { startsOn: new Date(parseDay(today).getTime() - DAY_MS).toISOString().slice(0, 10), endsOn: today, depositAmount: 1000000, requestKey: randomUUID() });
  const snapshot = await db.dailyTarget.findMany({ where: { cycleId: previous.id }, orderBy: { sortOrder: "asc" } });
  const next = [ids[2], ids[0], ids[1]];
  await reorderTemplates(owner, next);
  assert.deepEqual(await currentOrder(), next);
  assert.deepEqual(await db.dailyTarget.findMany({ where: { cycleId: previous.id }, orderBy: { sortOrder: "asc" } }), snapshot);
  const cycle = await createCycle(owner, { startsOn: today, endsOn: new Date(parseDay(today).getTime() + DAY_MS).toISOString().slice(0, 10), depositAmount: 1000000, requestKey: randomUUID() });
  assert.deepEqual((await db.dailyTarget.findMany({ where: { cycleId: cycle.id }, orderBy: { sortOrder: "asc" } })).map((item) => item.templateId), next);
});

test("daftar kedaluwarsa setelah pengeluaran diarsipkan ditolak", async () => {
  await db.planTemplate.update({ where: { id: ids[0] }, data: { archivedAt: new Date() } });
  const before = await currentOrder();
  await assert.rejects(reorderTemplates(owner, ids), /Daftar pengeluaran berubah/);
  assert.deepEqual(await currentOrder(), before);
});

test("dua permintaan bersamaan menyimpan satu urutan utuh tanpa nomor posisi ganda", async () => {
  const active = ids.slice(1);
  await Promise.all([reorderTemplates(owner, active), reorderTemplates(owner, [...active].reverse())]);
  const result = await db.planTemplate.findMany({ where: { userId: owner, archivedAt: null }, orderBy: { sortOrder: "asc" } });
  assert.deepEqual(result.map((item) => item.sortOrder), [0, 1]);
  assert.deepEqual(new Set(result.map((item) => item.id)), new Set(active));
});
