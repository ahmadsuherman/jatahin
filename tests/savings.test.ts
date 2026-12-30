import assert from "node:assert/strict";
import { test } from "node:test";
import { calculateBudget } from "../src/domain/calculate-budget";
import {
  evaluateGoal, perDayFor, reservedForCycle, savedInCycle, savingShare, savingsHistory, targetDateFromDuration,
  withdrawable,
} from "../src/domain/savings";

const today = "2026-11-25";
const laptop = (deposits: { savedOn: string; amount: number }[] = [], initialAmount = 0) => ({
  targetAmount: 3_000_000, initialAmount, startsOn: today, targetOn: "2026-12-31", deposits,
});
const november = { startsOn: "2026-11-01", endsOn: "2026-12-01" };
const december = { startsOn: "2026-12-01", endsOn: "2027-01-01" };

test("jatah nabung = sisa ÷ sisa hari, dibulatkan ke atas ke Rp100", () => {
  assert.equal(perDayFor(3_000_000, today, "2026-12-31"), 81_100);
  assert.equal(perDayFor(7_500_000, today, "2027-09-25"), 24_600);
  assert.equal(perDayFor(0, today, "2026-12-31"), 0);
  assert.equal(perDayFor(50_000, "2027-01-02", "2026-12-31"), 50_000);
});

test("durasi minggu dan bulan menjadi tanggal target", () => {
  assert.equal(targetDateFromDuration(today, 10, "bulan"), "2027-09-25");
  assert.equal(targetDateFromDuration(today, 2, "minggu"), "2026-12-09");
  assert.equal(targetDateFromDuration("2027-01-31", 1, "bulan"), "2027-02-28");
  assert.equal(targetDateFromDuration("2027-12-31", 2, "bulan"), "2028-02-29");
});

test("periode November hanya menanggung 6 hari tabungan laptop", () => {
  assert.equal(reservedForCycle(laptop(), november, today), 6 * 81_100);
  assert.equal(reservedForCycle(laptop(), december, today), 3_000_000 - 6 * 81_100);
});

test("hari yang terlewat disebar ke periode berikutnya", () => {
  const onTrack = laptop([{ savedOn: today, amount: 486_600 }]);
  assert.equal(evaluateGoal(onTrack, "2026-12-01").dueToday, 81_100);
  const behind = laptop([{ savedOn: today, amount: 300_000 }]);
  assert.equal(evaluateGoal(behind, "2026-12-01").dueToday, 87_100);
  assert.equal(reservedForCycle(behind, december, "2026-12-01"), 2_700_000);
});

test("target yang selesai di tengah periode hanya disisihkan sampai tanggal target", () => {
  const short = { ...laptop(), targetOn: "2026-12-15" };
  const perDay = perDayFor(3_000_000, "2026-12-01", "2026-12-15");
  assert.equal(reservedForCycle(short, december, "2026-12-01"), Math.min(3_000_000, perDay * 15));
  assert.equal(reservedForCycle({ ...laptop(), targetOn: "2026-11-20", startsOn: "2026-11-01" }, december, today), 0);
});

test("setoran hari ini tidak mengubah jatah hari ini dan mengurangi yang disisihkan", () => {
  const goal = laptop([{ savedOn: today, amount: 81_100 }]);
  const result = evaluateGoal(goal, today);
  assert.equal(result.dueToday, 81_100);
  assert.equal(result.doneToday, true);
  assert.equal(reservedForCycle(goal, november, today), 5 * 81_100);
  const partial = evaluateGoal(laptop([{ savedOn: today, amount: 50_000 }]), today);
  assert.equal(partial.doneToday, true);
  assert.equal(partial.savedToday, 50_000);
  assert.equal(partial.dueToday, 81_100);
});

test("status mengikuti garis rencana dan tercapai saat terkumpul penuh", () => {
  const start = { targetAmount: 1_000_000, initialAmount: 0, startsOn: "2026-11-01", targetOn: "2026-11-30" };
  assert.equal(evaluateGoal({ ...start, deposits: [{ savedOn: "2026-11-01", amount: 800_000 }] }, today).status, "sesuai");
  assert.equal(evaluateGoal({ ...start, deposits: [{ savedOn: "2026-11-01", amount: 300_000 }] }, today).status, "tertinggal");
  assert.equal(evaluateGoal({ ...start, deposits: [{ savedOn: "2026-11-01", amount: 950_000 }] }, today).status, "lebih-cepat");
  const done = evaluateGoal({ ...start, deposits: [{ savedOn: "2026-11-01", amount: 1_000_000 }] }, today);
  assert.equal(done.status, "tercapai");
  assert.equal(done.dueToday, 0);
  assert.equal(done.progress, 1);
  assert.equal(evaluateGoal({ ...start, deposits: [] }, "2026-12-02").status, "terlewat");
});

test("tarik dana mengurangi terkumpul dan setoran dihitung per periode", () => {
  const deposits = [
    { savedOn: "2026-11-25", amount: 200_000 },
    { savedOn: "2026-11-28", amount: -50_000 },
    { savedOn: "2026-12-02", amount: 100_000 },
  ];
  assert.equal(evaluateGoal(laptop(deposits, 100_000), "2026-12-03").saved, 350_000);
  assert.equal(savedInCycle(deposits, november), 150_000);
});

test("jatah aman per hari dikurangi setoran dan jatah nabung yang disisihkan", () => {
  const base = { depositAmount: 3_000_000, startsOn: "2026-11-01", endsOn: "2026-12-01", today, targets: [], extras: [{ amount: 1_000_000 }] };
  const plain = calculateBudget(base);
  const withSavings = calculateBudget({ ...base, savings: { saved: 200_000, reserved: 486_600 } });
  assert.equal(plain.balance, 2_000_000);
  assert.equal(withSavings.balance, 1_800_000);
  assert.equal(withSavings.spent, 1_000_000);
  assert.equal(withSavings.safePerDay, Math.floor((1_800_000 - 486_600) / 6));
});

test("porsi jatah nabung terhadap jatah harian", () => {
  assert.equal(savingShare(81_100, null), null);
  const share = savingShare(81_100, { startsOn: "2026-11-01", endsOn: "2026-12-01", depositAmount: 3_000_000 });
  assert.equal(share?.heavy, true);
  assert.equal(savingShare(20_000, { startsOn: "2026-11-01", endsOn: "2026-12-01", depositAmount: 3_000_000 })?.heavy, false);
});

test("riwayat grafik mengumpulkan setoran per hari sampai hari ini", () => {
  const points = savingsHistory({
    targetAmount: 400_000, initialAmount: 100_000, startsOn: "2026-11-24", targetOn: "2026-11-26",
    deposits: [{ savedOn: "2026-11-24", amount: 50_000 }, { savedOn: "2026-11-25", amount: 30_000 }],
  }, today);
  assert.deepEqual(points, [
    { day: "2026-11-24", saved: 150_000, plan: 200_000 },
    { day: "2026-11-25", saved: 180_000, plan: 300_000 },
    { day: "2026-11-26", saved: null, plan: 400_000 },
  ]);
});

test("tabungan bersama: sisa dibagi rata dan hanya setoran sendiri yang dihitung", () => {
  const mine = { savedOn: today, amount: 20_000 }, friend = { savedOn: today, amount: 40_600 };
  const shared = (deposits: typeof mine[], own: typeof mine[]) => ({ ...laptop(deposits), share: { people: 2, deposits: own } });
  const fresh = evaluateGoal(shared([], []), today);
  assert.equal(fresh.dueToday, 40_600);
  assert.equal(fresh.plannedPerDay, 40_600);
  assert.equal(reservedForCycle(shared([], []), november, today), 6 * 40_600);
  const paidByFriend = evaluateGoal(shared([friend], []), today);
  assert.equal(paidByFriend.saved, 40_600);
  assert.equal(paidByFriend.savedToday, 0);
  assert.equal(paidByFriend.doneToday, false);
  assert.equal(paidByFriend.dueToday, 40_600);
  const both = shared([friend, mine], [mine]);
  assert.equal(evaluateGoal(both, today).savedToday, 20_000);
  assert.equal(reservedForCycle(both, november, today), 6 * 40_600 - 20_000);
});

test("tabungan bersama: jatah tidak melebihi sisa setelah teman menyetor", () => {
  const friend = { savedOn: today, amount: 2_990_000 };
  assert.equal(evaluateGoal({ ...laptop([friend]), share: { people: 2, deposits: [] } }, today).dueToday, 10_000);
  const done = { savedOn: today, amount: 3_000_000 };
  const finished = { ...laptop([done]), share: { people: 2, deposits: [] } };
  assert.equal(evaluateGoal(finished, today).dueToday, 0);
  assert.equal(reservedForCycle(finished, november, today), 0);
});

test("anggota hanya bisa menarik bagiannya; pemilik memegang dana awal dan sisa yang keluar", () => {
  const goal = {
    ownerId: "a", initialAmount: 100_000, memberIds: ["b"],
    deposits: [{ userId: "a", amount: 50_000 }, { userId: "b", amount: 30_000 }, { userId: "b", amount: -10_000 }, { userId: "c", amount: 5_000 }, { userId: null, amount: 1_000 }],
  };
  assert.equal(withdrawable(goal, "b"), 20_000);
  assert.equal(withdrawable(goal, "a"), 156_000);
});
