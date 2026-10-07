import { test } from "node:test";
import assert from "node:assert/strict";
import { createHistoryReport, type ReportPeriodInput } from "../src/domain/history-report";
import { parseReportFilter } from "../src/features/history/schema";

const period: ReportPeriodInput = {
  id: "period1", startsOn: "2026-09-01", endsOn: "2026-10-01",
  income: 500000, routineExpenses: 35000, extraExpenses: 20000,
};

test("laporan satu periode merinci pengeluaran aktual dan selisih", () => {
  const report = createHistoryReport([period]);
  assert.equal(report.income, 500000);
  assert.equal(report.routineExpenses, 35000);
  assert.equal(report.extraExpenses, 20000);
  assert.equal(report.expenses, 55000);
  assert.equal(report.balance, 445000);
  assert.equal(report.periods[0].expenses, 55000);
  assert.equal(report.periods[0].balance, 445000);
});

test("penggabungan periode menjumlahkan pemasukan tanpa menambahkan selisih lagi", () => {
  const report = createHistoryReport([
    period,
    { ...period, id: "period2", income: 300000, routineExpenses: 100000, extraExpenses: 0 },
  ]);
  assert.equal(report.income, 800000);
  assert.equal(report.expenses, 155000);
  assert.equal(report.balance, 645000);
  assert.equal(report.periods.length, 2);
});

test("pengeluaran melebihi pemasukan menghasilkan selisih negatif", () => {
  const report = createHistoryReport([{ ...period, income: 10000 }]);
  assert.equal(report.balance, -45000);
  assert.equal(report.periods[0].balance, -45000);
});

test("periode tanpa pengeluaran dan laporan kosong tetap menghasilkan nol", () => {
  const report = createHistoryReport([{ ...period, income: 0, routineExpenses: 0, extraExpenses: 0 }]);
  assert.equal(report.balance, 0);
  assert.equal(report.expenses, 0);
  assert.deepEqual(createHistoryReport([]), { periods: [], income: 0, routineExpenses: 0, extraExpenses: 0, expenses: 0, balance: 0 });
});

test("duplikasi periode, nominal invalid, dan tanggal invalid ditolak", () => {
  assert.throws(() => createHistoryReport([period, period]), /berulang/);
  for (const value of [-1, 0.5, NaN, Infinity, Number.MAX_SAFE_INTEGER + 1]) {
    for (const field of ["income", "routineExpenses", "extraExpenses"] as const)
      assert.throws(() => createHistoryReport([{ ...period, [field]: value }]), /Nominal/);
  }
  assert.throws(() => createHistoryReport([{ ...period, endsOn: period.startsOn }]), /Tanggal/);
  assert.throws(() => createHistoryReport([{ ...period, startsOn: "2026-02-30" }]));
});

test("overflow per periode dan saat menggabungkan periode ditolak", () => {
  assert.throws(() => createHistoryReport([{ ...period, routineExpenses: Number.MAX_SAFE_INTEGER, extraExpenses: 1 }]), /melampaui/);
  assert.throws(() => createHistoryReport([
    { ...period, income: Number.MAX_SAFE_INTEGER }, { ...period, id: "period2", income: 1 },
  ]), /melampaui/);
  assert.throws(() => createHistoryReport([
    { ...period, routineExpenses: Number.MAX_SAFE_INTEGER, extraExpenses: 0 },
    { ...period, id: "period2", routineExpenses: 0, extraExpenses: 1 },
  ]), /melampaui/);
});

test("filter default semua periode dan pilihan satu atau gabungan diterima", () => {
  assert.deepEqual(parseReportFilter({}).data, { view: "all", period: [] });
  assert.deepEqual(parseReportFilter({ view: "selected", period: "period1" }).data, { view: "selected", period: ["period1"] });
  assert.deepEqual(parseReportFilter({ view: "selected", period: ["period1", "period2"] }).data, { view: "selected", period: ["period1", "period2"] });
});

test("filter kosong, duplikat, terlalu banyak, dan parameter tidak valid ditolak", () => {
  for (const params of [
    { view: "selected" },
    { view: "selected", period: ["period1", "period1"] },
    { view: "selected", period: "../foreign" },
    { view: "selected", period: Array.from({ length: 101 }, (_, index) => `period${index}`) },
    { view: ["all", "selected"] },
    { view: "other" },
    { view: "all", period: "period1" },
  ]) assert.equal(parseReportFilter(params).success, false);
});
