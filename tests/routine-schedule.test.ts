import { test } from "node:test";
import assert from "node:assert/strict";
import {
  maskFromMonthDays, monthDaysFromMask, occursOn, scheduleLabel, validSchedule,
} from "../src/domain/routine-schedule";
import { generateDailyTargets } from "../src/domain/generate-daily-targets";
import { generateTargetsFrom } from "../src/domain/generate-remaining-targets";

const day = (value: string) => new Date(`${value}T00:00:00.000Z`);
const days = (targets: { targetOn: Date }[]) => targets.map((target) => target.targetOn.toISOString().slice(0, 10));
const listrik = {
  id: "listrik", name: "Listrik", plannedAmount: 300_000,
  activeDaysMask: 0, monthDaysMask: maskFromMonthDays([15]), sortOrder: 0,
};

test("mask tanggal bulanan bolak-balik untuk tanggal 1–31", () => {
  assert.deepEqual(monthDaysFromMask(maskFromMonthDays([1, 15, 31])), [1, 15, 31]);
  assert.equal(maskFromMonthDays([31]), 2 ** 30);
  assert.ok(maskFromMonthDays([31]) > 0);
});

test("jadwal harus mingguan atau bulanan, tidak keduanya", () => {
  assert.equal(validSchedule({ activeDaysMask: 31 }), true);
  assert.equal(validSchedule({ activeDaysMask: 31, monthDaysMask: 0 }), true);
  assert.equal(validSchedule({ activeDaysMask: 0, monthDaysMask: 1 }), true);
  assert.equal(validSchedule({ activeDaysMask: 0, monthDaysMask: 0 }), false);
  assert.equal(validSchedule({ activeDaysMask: 31, monthDaysMask: 1 }), false);
  assert.equal(validSchedule({ activeDaysMask: 128 }), false);
  assert.equal(validSchedule({ activeDaysMask: 0, monthDaysMask: 2 ** 31 }), false);
});

test("tanggal 29–31 jatuh di hari terakhir bulan yang lebih pendek", () => {
  const akhir = { activeDaysMask: 0, monthDaysMask: maskFromMonthDays([31]) };
  assert.equal(occursOn(akhir, day("2026-11-30")), true);
  assert.equal(occursOn(akhir, day("2026-11-29")), false);
  assert.equal(occursOn(akhir, day("2026-12-31")), true);
  assert.equal(occursOn(akhir, day("2026-12-30")), false);
  const tiga = { activeDaysMask: 0, monthDaysMask: maskFromMonthDays([30]) };
  assert.equal(occursOn(tiga, day("2027-02-28")), true);
  assert.equal(occursOn(tiga, day("2028-02-29")), true);
  assert.equal(occursOn(tiga, day("2028-02-28")), false);
});

test("listrik tanggal 15 muncul sekali di periode 1 Desember–1 Januari dan dua kali di 62 hari", () => {
  assert.deepEqual(days(generateDailyTargets("2026-12-01", "2027-01-01", [listrik])), ["2026-12-15"]);
  assert.deepEqual(days(generateDailyTargets("2026-12-01", "2027-01-31", [listrik])), ["2026-12-15", "2027-01-15"]);
  const [target] = generateDailyTargets("2026-12-01", "2027-01-01", [listrik]);
  assert.equal(target.plannedAmount, 300_000);
  assert.equal(target.templateId, "listrik");
});

test("jadwal mingguan lama tetap sama tanpa monthDaysMask", () => {
  const sarapan = { id: "s", name: "Sarapan", plannedAmount: 15_000, activeDaysMask: 31, sortOrder: 0 };
  assert.deepEqual(days(generateDailyTargets("2026-12-04", "2026-12-08", [sarapan])), ["2026-12-04", "2026-12-07"]);
  assert.throws(() => generateDailyTargets("2026-12-01", "2026-12-02", [{ ...listrik, activeDaysMask: 1 }]));
});

test("penambahan ke periode berjalan hanya membuat target mulai hari ini", () => {
  assert.deepEqual(days(generateTargetsFrom("2026-12-01", "2027-01-01", "2026-12-10", [listrik])), ["2026-12-15"]);
  assert.deepEqual(days(generateTargetsFrom("2026-12-01", "2027-01-01", "2026-12-15", [listrik])), ["2026-12-15"]);
  assert.deepEqual(generateTargetsFrom("2026-12-01", "2027-01-01", "2026-12-16", [listrik]), []);
  const harian = { id: "k", name: "Kopi", plannedAmount: 10_000, activeDaysMask: 127, sortOrder: 0 };
  assert.deepEqual(days(generateTargetsFrom("2026-12-01", "2026-12-05", "2026-12-03", [harian])), ["2026-12-03", "2026-12-04"]);
});

test("label jadwal mudah dibaca", () => {
  assert.equal(scheduleLabel(listrik), "Tiap tanggal 15");
  assert.equal(scheduleLabel({ activeDaysMask: 0, monthDaysMask: maskFromMonthDays([1, 15]) }), "Tiap tanggal 1 dan 15");
  assert.equal(scheduleLabel({ activeDaysMask: 0, monthDaysMask: maskFromMonthDays([1, 10, 20]) }), "Tiap tanggal 1, 10 dan 20");
  assert.equal(scheduleLabel({ activeDaysMask: 127 }), "Setiap hari");
  assert.equal(scheduleLabel({ activeDaysMask: 31 }), "Senin–Jumat");
  assert.equal(scheduleLabel({ activeDaysMask: 96 }), "Sabtu dan Minggu");
  assert.equal(scheduleLabel({ activeDaysMask: 5 }), "Sen dan Rab");
});
