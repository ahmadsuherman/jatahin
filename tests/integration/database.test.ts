import { after, before, test } from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { db } from "../../src/server/db";
import { createCycle } from "../../src/server/services/create-cycle";
import { updateTarget } from "../../src/server/services/update-target";
import {
  saveExpense,
  removeExpense,
} from "../../src/server/services/manage-expense";
import { cycleSchema } from "../../src/features/cycles/schema";
import { expenseSchema } from "../../src/features/expenses/schema";
import { validated } from "../../src/lib/validation";
import { dayKey, todayKey, parseDay, DAY_MS } from "../../src/lib/calendar";
const url = process.env.DATABASE_URL;
if (!url || new URL(url).pathname !== "/jatahku_test")
  throw new Error("Gunakan database terpisah bernama jatahku_test.");
const prefix = randomUUID();
let owner: string, other: string, templateId: string;
const today = todayKey();
const nextDay = dayKey(new Date(parseDay(today).getTime() + DAY_MS));
const cycleInput = () =>
  cycleSchema.parse({
    startsOn: today,
    endsOn: nextDay,
    depositAmount: "100000",
    requestKey: randomUUID(),
  });
before(async () => {
  owner = (
    await db.user.create({
      data: {
        googleSubject: `test-owner-${prefix}`,
        email: "owner@example.invalid",
        paydayDay: 25,
      },
    })
  ).id;
  other = (
    await db.user.create({
      data: {
        googleSubject: `test-other-${prefix}`,
        email: "other@example.invalid",
        paydayDay: 25,
      },
    })
  ).id;
  templateId = (
    await db.planTemplate.create({
      data: {
        userId: owner,
        name: "Sarapan",
        plannedAmount: 15000,
        activeDaysMask: 127,
      },
    })
  ).id;
});
after(async () => {
  const users = [owner, other].filter(Boolean);
  if (users.length) {
    await db.extraExpense.deleteMany({
      where: { cycle: { userId: { in: users } } },
    });
    await db.dailyTarget.deleteMany({
      where: { cycle: { userId: { in: users } } },
    });
    await db.cycle.deleteMany({ where: { userId: { in: users } } });
    await db.planTemplate.deleteMany({ where: { userId: { in: users } } });
  }
  await db.user.deleteMany({
    where: {
      googleSubject: { in: [`test-owner-${prefix}`, `test-other-${prefix}`] },
    },
  });
  await db.$disconnect();
});
test("cycle atomik, snapshot, idempotensi, dan overlap concurrent", async () => {
  const data = cycleInput();
  const result = await Promise.all([
    createCycle(owner, data),
    createCycle(owner, data),
  ]);
  assert.equal(result[0].id, result[1].id);
  await assert.rejects(
    createCycle(owner, { ...data, depositAmount: 200000 }),
    /sudah digunakan/,
  );
  const target = await db.dailyTarget.findFirstOrThrow({
    where: { cycleId: result[0].id },
  });
  assert.equal(target.templateId, templateId);
  assert.equal(target.plannedAmount, 15000);
  await db.planTemplate.update({
    where: { id: templateId },
    data: { plannedAmount: 25000, archivedAt: new Date() },
  });
  assert.equal(
    (await db.dailyTarget.findUniqueOrThrow({ where: { id: target.id } }))
      .plannedAmount,
    15000,
  );
  await assert.rejects(createCycle(owner, cycleInput()), /bertumpuk/);
  const overlap = await Promise.allSettled([
    createCycle(other, cycleInput()),
    createCycle(other, cycleInput()),
  ]);
  assert.equal(overlap.filter((item) => item.status === "fulfilled").length, 1);
  await db.cycle.deleteMany({ where: { userId: other } });
});
test("pembayaran, aktual Rp0, konflik versi, dan isolasi user", async () => {
  const target = await db.dailyTarget.findFirstOrThrow({
    where: { cycle: { userId: owner } },
  });
  await assert.rejects(
    updateTarget(other, {
      id: target.id,
      version: 0,
      operation: "pay",
      actualAmount: 15000,
    }),
    /tidak ditemukan/,
  );
  await updateTarget(owner, {
    id: target.id,
    version: 0,
    operation: "pay",
    actualAmount: 15000,
  });
  await assert.rejects(
    updateTarget(owner, {
      id: target.id,
      version: 0,
      operation: "edit",
      actualAmount: 17000,
    }),
    /tab lain/,
  );
  await updateTarget(owner, {
    id: target.id,
    version: 1,
    operation: "edit",
    actualAmount: 0,
  });
  const paid = await db.dailyTarget.findUniqueOrThrow({
    where: { id: target.id },
  });
  assert.equal(paid.actualAmount, 0);
  assert.ok(paid.paidAt);
  await updateTarget(owner, {
    id: target.id,
    version: 2,
    operation: "unpay",
    actualAmount: 0,
  });
  const unpaid = await db.dailyTarget.findUniqueOrThrow({
    where: { id: target.id },
  });
  assert.equal(unpaid.actualAmount, null);
  assert.equal(unpaid.paidAt, null);
});
test("extras idempoten, tanggal tervalidasi, edit dan hapus berotorisasi", async () => {
  const cycle = await db.cycle.findFirstOrThrow({ where: { userId: owner } });
  const data = expenseSchema.parse({
    cycleId: cycle.id,
    requestKey: randomUUID(),
    spentOn: today,
    name: "Transportasi",
    amount: "10000",
    note: "",
  });
  await assert.rejects(saveExpense(other, data), /tidak ditemukan/);
  await Promise.all([saveExpense(owner, data), saveExpense(owner, data)]);
  const expense = await db.extraExpense.findFirstOrThrow({
    where: { cycleId: cycle.id },
  });
  assert.equal(
    await db.extraExpense.count({ where: { cycleId: cycle.id } }),
    1,
  );
  await assert.rejects(
    saveExpense(owner, { ...data, amount: 11000 }),
    /sudah digunakan/,
  );
  await assert.rejects(
    saveExpense(owner, { ...data, requestKey: randomUUID(), spentOn: nextDay }),
    /Tanggal pengeluaran/,
  );
  await saveExpense(owner, {
    ...data,
    id: expense.id,
    version: 0,
    amount: 12000,
  });
  await assert.rejects(
    removeExpense(other, { id: expense.id, version: 1 }),
    /tidak ditemukan/,
  );
  await assert.rejects(
    removeExpense(owner, { id: expense.id, version: 0 }),
    /Data berubah/,
  );
  await removeExpense(owner, { id: expense.id, version: 1 });
});
test("MySQL CHECK menolak data rusak walau melewati aplikasi", async () => {
  const target = await db.dailyTarget.findFirstOrThrow({
    where: { cycle: { userId: owner } },
  });
  await assert.rejects(
    db.dailyTarget.update({
      where: { id: target.id },
      data: { actualAmount: -1, paidAt: new Date() },
    }),
  );
  await assert.rejects(
    db.dailyTarget.update({
      where: { id: target.id },
      data: { actualAmount: 1, paidAt: null },
    }),
  );
  await assert.rejects(
    db.user.update({ where: { id: owner }, data: { paydayDay: 0 } }),
  );
});
test("Zod menolak input uang, tanggal, dan form kosong", () => {
  assert.throws(() =>
    validated(cycleSchema, { ...cycleInput(), depositAmount: "10.5" }),
  );
  assert.throws(() =>
    validated(cycleSchema, { ...cycleInput(), depositAmount: "" }),
  );
  assert.throws(() =>
    validated(cycleSchema, { ...cycleInput(), startsOn: "2026-02-30" }),
  );
});

test("transaksi gagal tidak meninggalkan cycle sebagian", async () => {
  await assert.rejects(
    createCycle(other, { ...cycleInput(), depositAmount: -1 }),
  );
  assert.equal(await db.cycle.count({ where: { userId: other } }), 0);
});
