// Tabungan: target, jatah nabung harian, status, dan bagian yang disisihkan
// dari periode jatah. Semua tanggal berupa kunci hari WIB "YYYY-MM-DD".
import { DAY_MS, parseDay } from "../lib/calendar";

export const MAX_ACTIVE_GOALS = 5;
// Tabungan bersama: jumlah orang termasuk pemilik, dan masa berlaku tautan undangan.
export const MAX_SAVERS = 5;
export const INVITE_DAYS = 7;
// Jatah nabung dibulatkan ke atas ke kelipatan ini agar mudah disetor.
export const SAVING_ROUNDING = 100;
// Di atas porsi ini dari jatah harian, pengguna diberi saran sebelum menyimpan.
export const HEAVY_SHARE = 0.3;

export interface SavingDepositInput {
  savedOn: string;
  // Positif = setor, negatif = tarik.
  amount: number;
}

export interface SavingGoalInput {
  targetAmount: number;
  initialAmount: number;
  startsOn: string;
  // Hari terakhir target (inklusif).
  targetOn: string;
  deposits: readonly SavingDepositInput[];
  // Hanya untuk tabungan bersama: jumlah orang dan setoran milik pengguna ini.
  // Sisa target dibagi rata; hanya bagian dan setoran sendiri yang masuk jatahnya.
  share?: { people: number; deposits: readonly SavingDepositInput[] };
}

export const ownDeposits = (goal: Pick<SavingGoalInput, "deposits" | "share">) => goal.share?.deposits ?? goal.deposits;

const totalOn = (deposits: readonly SavingDepositInput[], day: string) =>
  deposits.filter((deposit) => deposit.savedOn === day).reduce((total, deposit) => total + deposit.amount, 0);

export type SavingStatus = "tercapai" | "lebih-cepat" | "sesuai" | "tertinggal" | "terlewat";

function daysBetween(from: string, to: string): number {
  return Math.round((parseDay(to).getTime() - parseDay(from).getTime()) / DAY_MS);
}

function addDays(day: string, delta: number): string {
  return new Date(parseDay(day).getTime() + delta * DAY_MS).toISOString().slice(0, 10);
}

export function roundUpSaving(value: number): number {
  return value <= 0 ? 0 : Math.ceil(value / SAVING_ROUNDING) * SAVING_ROUNDING;
}

// Jatah per hari untuk mengumpulkan `remaining` dari `from` sampai `targetOn`.
export function perDayFor(remaining: number, from: string, targetOn: string): number {
  if (remaining <= 0) return 0;
  const days = daysBetween(from, targetOn) + 1;
  return days <= 0 ? remaining : roundUpSaving(remaining / days);
}

// Tanggal target dari durasi: N minggu atau N bulan sejak hari ini.
export function targetDateFromDuration(today: string, amount: number, unit: "minggu" | "bulan"): string {
  if (unit === "minggu") return addDays(today, amount * 7);
  const [year, month, date] = today.split("-").map(Number);
  // Dihitung dalam UTC; tanggal yang tidak ada (31 Feb) jatuh ke akhir bulan.
  const lastOfMonth = new Date(Date.UTC(year, month - 1 + amount + 1, 0)).getUTCDate();
  return new Date(Date.UTC(year, month - 1 + amount, Math.min(date, lastOfMonth))).toISOString().slice(0, 10);
}

export function evaluateGoal(goal: SavingGoalInput, today: string) {
  const deposited = goal.deposits.reduce((total, deposit) => total + deposit.amount, 0);
  const people = goal.share?.people ?? 1;
  const savedToday = totalOn(ownDeposits(goal), today);
  const saved = goal.initialAmount + deposited;
  const remaining = Math.max(0, goal.targetAmount - saved);
  const achieved = saved >= goal.targetAmount;
  // Jatah hari ini dihitung dari saldo sebelum setoran hari ini, jadi tidak
  // berubah setelah dicentang; hari yang terlewat disebar ke sisa hari.
  const due = achieved && savedToday <= 0
    ? 0
    : today > goal.targetOn
      ? Math.ceil(remaining / people)
      : perDayFor((goal.targetAmount - (saved - totalOn(goal.deposits, today))) / people, today, goal.targetOn);
  // Teman bisa saja sudah menutup hampir semua sisa hari ini.
  const dueToday = goal.share ? Math.min(due, remaining + Math.max(0, savedToday)) : due;
  const totalDays = daysBetween(goal.startsOn, goal.targetOn) + 1;
  const plannedPerDay = perDayFor(goal.targetAmount - goal.initialAmount, goal.startsOn, goal.targetOn);
  const elapsed = Math.min(totalDays, Math.max(0, daysBetween(goal.startsOn, today)));
  const expected = goal.initialAmount + Math.round(((goal.targetAmount - goal.initialAmount) * elapsed) / totalDays);
  const status: SavingStatus = achieved
    ? "tercapai"
    : today > goal.targetOn
      ? "terlewat"
      : saved > expected + plannedPerDay
        ? "lebih-cepat"
        : saved < expected - plannedPerDay
          ? "tertinggal"
          : "sesuai";
  return {
    saved,
    savedToday,
    remaining,
    progress: goal.targetAmount > 0 ? Math.min(1, Math.max(0, saved / goal.targetAmount)) : 1,
    dueToday,
    // Seperti target rutin: sudah dicentang jika ada setoran hari ini,
    // walaupun nominal aktualnya berbeda dari jatah.
    doneToday: savedToday > 0,
    plannedPerDay: people === 1
      ? plannedPerDay
      : perDayFor((goal.targetAmount - goal.initialAmount) / people, goal.startsOn, goal.targetOn),
    daysLeft: Math.max(0, daysBetween(today, goal.targetOn) + 1),
    expected,
    status,
  };
}

export type GoalEvaluation = ReturnType<typeof evaluateGoal>;

// Bagian tabungan yang ditanggung satu periode jatah: hanya hari yang
// tumpang tindih antara periode (sejak hari ini) dan target.
export function reservedForCycle(
  goal: SavingGoalInput,
  cycle: { startsOn: string; endsOn: string },
  today: string,
): number {
  const evaluation = evaluateGoal(goal, today);
  if (evaluation.remaining === 0) return 0;
  const from = today > cycle.startsOn ? today : cycle.startsOn;
  const lastCycleDay = addDays(cycle.endsOn, -1);
  const to = goal.targetOn < lastCycleDay ? goal.targetOn : lastCycleDay;
  const overlap = daysBetween(from, to) + 1;
  if (overlap <= 0) return 0;
  // Periode yang belum mulai: anggap jatah hari ini tetap disetor sampai periode itu mulai.
  const before = Math.max(0, daysBetween(today, from)) * evaluation.dueToday;
  const alreadyToday = from === today ? Math.max(0, evaluation.savedToday) : 0;
  const remaining = Math.ceil(evaluation.remaining / (goal.share?.people ?? 1));
  const left = Math.max(0, remaining - Math.max(0, before - Math.max(0, evaluation.savedToday)));
  return Math.max(0, Math.min(left, evaluation.dueToday * overlap - alreadyToday));
}

// Setoran bersih yang terjadi di dalam periode jatah (tarik mengembalikan saldo).
export function savedInCycle(
  deposits: readonly SavingDepositInput[],
  cycle: { startsOn: string; endsOn: string },
): number {
  return deposits
    .filter((deposit) => deposit.savedOn >= cycle.startsOn && deposit.savedOn < cycle.endsOn)
    .reduce((total, deposit) => total + deposit.amount, 0);
}

// Porsi jatah nabung terhadap jatah harian rata-rata periode berjalan.
export function savingShare(perDay: number, cycle: { startsOn: string; endsOn: string; depositAmount: number } | null) {
  if (!cycle || perDay <= 0) return null;
  const days = daysBetween(cycle.startsOn, cycle.endsOn);
  if (days <= 0 || cycle.depositAmount <= 0) return null;
  const share = perDay / (cycle.depositAmount / days);
  return { share, heavy: share > HEAVY_SHARE };
}

// Data grafik: terkumpul kumulatif per hari dibanding garis rencana awal.
export function savingsHistory(goal: SavingGoalInput, today: string) {
  const totalDays = daysBetween(goal.startsOn, goal.targetOn) + 1;
  const perDay = new Map<string, number>();
  for (const deposit of goal.deposits)
    perDay.set(deposit.savedOn, (perDay.get(deposit.savedOn) ?? 0) + deposit.amount);
  let running = goal.initialAmount;
  return Array.from({ length: Math.max(1, totalDays) }, (_, index) => {
    const day = addDays(goal.startsOn, index);
    running += perDay.get(day) ?? 0;
    return {
      day,
      saved: day <= today ? running : null,
      plan: goal.initialAmount + Math.round(((goal.targetAmount - goal.initialAmount) * (index + 1)) / totalDays),
    };
  });
}

export interface SaverDeposit { userId: string | null; amount: number }

// Dana yang boleh ditarik seseorang dari tabungan. Anggota hanya bagiannya
// sendiri; pemilik juga memegang dana awal dan sisa dari anggota yang keluar.
export function withdrawable(
  goal: { ownerId: string; initialAmount: number; memberIds: readonly string[]; deposits: readonly SaverDeposit[] },
  userId: string,
): number {
  const total = goal.deposits.reduce((sum, deposit) => sum + deposit.amount, goal.initialAmount);
  const contributed = (id: string) =>
    goal.deposits.reduce((sum, deposit) => (deposit.userId === id ? sum + deposit.amount : sum), 0);
  return userId === goal.ownerId
    ? total - goal.memberIds.reduce((sum, id) => sum + contributed(id), 0)
    : Math.min(total, contributed(userId));
}
