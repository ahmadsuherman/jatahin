import { test } from "node:test";
import assert from "node:assert/strict";
import {
  apiTokenMatches,
  bearerToken,
  generateApiToken,
  hashApiToken,
} from "../src/domain/api-token";
import {
  ApiQueryError,
  buildSummary,
  mergeTransactions,
  parseInstant,
  parseTransactionQuery,
  toJakartaIso,
} from "../src/domain/api-v1";

test("token baru hanya menyimpan hash SHA-256 dan cocok secara konstan", () => {
  const { token, hash, prefix } = generateApiToken();
  assert.match(token, /^jth_[A-Za-z0-9_-]{43}$/);
  assert.match(hash, /^[0-9a-f]{64}$/);
  assert.notEqual(hash, token);
  assert.equal(hash, hashApiToken(token));
  assert.ok(token.startsWith(prefix));
  assert.equal(prefix.length, 12);
  assert.ok(apiTokenMatches(hash, token));
  assert.notEqual(generateApiToken().token, token);
});

test("token salah, dicabut, atau berformat aneh ditolak", () => {
  const { token, hash } = generateApiToken();
  const other = generateApiToken().token;
  assert.equal(apiTokenMatches(hash, other), false);
  assert.equal(apiTokenMatches(null, token), false);
  assert.equal(apiTokenMatches("bukan-hash", token), false);
  assert.equal(apiTokenMatches(hash, "password123"), false);
  assert.throws(() => hashApiToken("password123"));
});

test("header Authorization hanya menerima skema Bearer dengan token valid", () => {
  const { token } = generateApiToken();
  assert.equal(bearerToken(`Bearer ${token}`), token);
  assert.equal(bearerToken(`bearer ${token}`), token);
  assert.equal(bearerToken(null), null);
  assert.equal(bearerToken(""), null);
  assert.equal(bearerToken(token), null);
  assert.equal(bearerToken(`Basic ${token}`), null);
  assert.equal(bearerToken(`Bearer ${token} ekstra`), null);
  assert.equal(bearerToken("Bearer jth_pendek"), null);
});

test("since menerima tanggal WIB dan datetime ISO", () => {
  assert.equal(parseInstant("2026-10-01", "since").toISOString(), "2026-09-30T17:00:00.000Z");
  assert.equal(parseInstant("2026-10-18T09:00:00+07:00", "since").toISOString(), "2026-10-18T02:00:00.000Z");
  assert.equal(parseInstant("2026-10-18T02:00:00.250Z", "since").toISOString(), "2026-10-18T02:00:00.250Z");
  assert.equal(parseInstant("2026-10-18T09:00", "since").toISOString(), "2026-10-18T02:00:00.000Z");
  for (const value of ["", "kemarin", "2026-02-30", "2026-10-18T25:00", "2026-10-18 09:00", "1999-12-31", "2026-10-18T09:00+15:00", "1729216800"])
    assert.throws(() => parseInstant(value, "since"), ApiQueryError, value);
});

test("query transaksi memvalidasi limit, rentang, dan parameter asing", () => {
  assert.deepEqual(parseTransactionQuery(new URLSearchParams()), { since: null, until: null, limit: 50 });
  const query = parseTransactionQuery(new URLSearchParams("since=2026-10-01&until=2026-10-02&limit=200"));
  assert.equal(query.limit, 200);
  assert.equal(query.until?.toISOString(), "2026-10-01T17:00:00.000Z");
  for (const value of ["limit=0", "limit=201", "limit=abc", "limit=-1", "since=2026-10-02&until=2026-10-01", "since=2026-10-01&since=2026-10-02", "foo=bar"])
    assert.throws(() => parseTransactionQuery(new URLSearchParams(value)), ApiQueryError, value);
});

test("waktu ditulis dengan zona +07:00", () => {
  assert.equal(toJakartaIso(new Date("2026-10-18T01:12:00.000Z")), "2026-10-18T08:12:00.000+07:00");
  assert.equal(toJakartaIso(new Date("2026-10-17T17:00:00.000Z")), "2026-10-18T00:00:00.000+07:00");
});

const day = (value: string) => new Date(`${value}T00:00:00.000Z`);
const cycle = {
  id: "cyc1",
  startsOn: day("2026-10-01"),
  endsOn: day("2026-11-01"),
  depositAmount: 5_000_000,
  dailyTargets: [
    { id: "t1", templateId: "makan", name: "Makan", targetOn: day("2026-10-17"), plannedAmount: 50_000, actualAmount: 45_000, paidAt: new Date("2026-10-17T05:00:00Z") },
    { id: "t2", templateId: "makan", name: "Makan siang", targetOn: day("2026-10-18"), plannedAmount: 50_000, actualAmount: 60_000, paidAt: new Date("2026-10-18T01:12:00Z") },
    { id: "t3", templateId: "makan", name: "Makan siang", targetOn: day("2026-10-19"), plannedAmount: 50_000, actualAmount: null, paidAt: null },
    { id: "t4", templateId: "bensin", name: "Bensin", targetOn: day("2026-10-18"), plannedAmount: 20_000, actualAmount: null, paidAt: null },
  ],
  extraExpenses: [
    { id: "e1", name: "Kopi", amount: 25_000, note: "Kopi susu", spentOn: day("2026-10-18"), createdAt: new Date("2026-10-18T01:30:00Z") },
    { id: "e2", name: "Parkir", amount: 5_000, note: null, spentOn: day("2026-10-16"), createdAt: new Date("2026-10-18T00:30:00Z") },
  ],
};

test("summary memetakan periode, alokasi rutin, pengeluaran tambahan, dan hari ini", () => {
  const summary = buildSummary(cycle, new Date("2026-10-18T02:00:00Z"));
  assert.equal(summary.asOf, "2026-10-18T09:00:00.000+07:00");
  assert.equal(summary.currency, "IDR");
  assert.equal(summary.balance, 5_000_000 - 45_000 - 60_000 - 25_000 - 5_000);
  assert.deepEqual(summary.period, { id: "cyc1", start: "2026-10-01", end: "2026-10-31" });
  assert.deepEqual(summary.allocations, [
    { id: "makan", name: "Makan siang", allocated: 150_000, spent: 105_000, remaining: 45_000 },
    { id: "bensin", name: "Bensin", allocated: 20_000, spent: 0, remaining: 20_000 },
  ]);
  assert.deepEqual(summary.extraExpense, { spent: 30_000, count: 2 });
  assert.deepEqual(summary.today, { date: "2026-10-18", inflow: 0, outflow: 85_000 });
  assert.equal(summary.budget?.remainingTarget, 70_000);
  assert.equal(summary.budget?.spent, 135_000);
  assert.deepEqual(summary.recent.map((item) => item.id), ["e1", "t2", "e2", "t1"]);
  assert.deepEqual(summary.recent[0], {
    id: "e1", at: "2026-10-18T08:30:00.000+07:00", date: "2026-10-18", type: "out",
    kind: "extra", amount: 25_000, allocationId: null, name: "Kopi", note: "Kopi susu",
  });
  assert.equal(summary.recent[1].allocationId, "makan");
  assert.equal(summary.recent[1].amount, 60_000);
});

test("summary tanpa periode aktif tetap jujur", () => {
  const summary = buildSummary(null, new Date("2026-10-18T02:00:00Z"));
  assert.equal(summary.balance, null);
  assert.equal(summary.period, null);
  assert.deepEqual(summary.allocations, []);
  assert.deepEqual(summary.today, { date: "2026-10-18", inflow: 0, outflow: 0 });
});

test("gabungan transaksi diurutkan terbaru dan memberi tanda hasMore", () => {
  const first = mergeTransactions(cycle.dailyTargets, cycle.extraExpenses, 2);
  assert.deepEqual(first.items.map((item) => item.id), ["e1", "t2"]);
  assert.equal(first.hasMore, true);
  const all = mergeTransactions(cycle.dailyTargets, cycle.extraExpenses, 10);
  assert.equal(all.items.length, 4);
  assert.equal(all.hasMore, false);
});

test("summary memasukkan tabungan ke saldo dan jatah aman", () => {
  const summary = buildSummary(cycle, new Date("2026-10-18T02:00:00Z"), {
    cycle: { saved: 100_000, reserved: 140_000 },
    totalSaved: 600_000,
    perDayToday: 10_000,
    goals: [{ id: "g1", name: "Laptop", targetAmount: 8_000_000, saved: 600_000, targetOn: "2027-09-25", dueToday: 10_000, status: "sesuai" }],
  });
  assert.equal(summary.balance, 5_000_000 - 135_000 - 100_000);
  assert.equal(summary.budget?.savedThisPeriod, 100_000);
  assert.equal(summary.budget?.savingsReserved, 140_000);
  assert.equal(summary.savings?.goals[0].name, "Laptop");
  assert.equal(buildSummary(cycle, new Date("2026-10-18T02:00:00Z")).savings, null);
});
