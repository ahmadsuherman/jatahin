import { calculateBudget } from "./calculate-budget";
import { DAY_MS, dayKey, parseDay, todayKey } from "../lib/calendar";
const JAKARTA_OFFSET_MS = 7 * 60 * 60 * 1000;
export const DEFAULT_TRANSACTION_LIMIT = 50;
export const MAX_TRANSACTION_LIMIT = 200;
export const SUMMARY_RECENT_LIMIT = 10;
export class ApiQueryError extends Error {}
export function toJakartaIso(date: Date): string {
  const shifted = new Date(date.getTime() + JAKARTA_OFFSET_MS);
  return `${shifted.toISOString().slice(0, 23)}+07:00`;
}
const DATETIME_PATTERN =
  /^(\d{4}-\d{2}-\d{2})T(\d{2}):(\d{2})(?::(\d{2})(?:\.(\d{1,3}))?)?(Z|[+-](\d{2}):(\d{2}))?$/;
export function parseInstant(value: string, field: string): Date {
  const invalid = () =>
    new ApiQueryError(
      `Parameter ${field} harus tanggal (YYYY-MM-DD) atau waktu ISO 8601.`,
    );
  let day: string;
  let text: string;
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    day = value;
    text = `${value}T00:00:00+07:00`;
  } else {
    const match = DATETIME_PATTERN.exec(value);
    if (!match) throw invalid();
    const [, date, hour, minute, second = "0", , zone, zoneHour, zoneMinute] = match;
    if (Number(hour) > 23 || Number(minute) > 59 || Number(second) > 59)
      throw invalid();
    if (zoneHour !== undefined && (Number(zoneHour) > 14 || Number(zoneMinute) > 59))
      throw invalid();
    day = date;
    text = zone ? value : `${value}+07:00`;
  }
  try {
    const year = parseDay(day).getUTCFullYear();
    if (year < 2000 || year > 2100) throw invalid();
  } catch {
    throw invalid();
  }
  const instant = new Date(text);
  if (Number.isNaN(instant.getTime())) throw invalid();
  return instant;
}
export interface TransactionQuery {
  since: Date | null;
  until: Date | null;
  limit: number;
}
export function parseTransactionQuery(params: URLSearchParams): TransactionQuery {
  const allowed = new Set(["since", "until", "limit"]);
  const seen = new Set<string>();
  for (const key of params.keys()) {
    if (!allowed.has(key))
      throw new ApiQueryError(`Parameter ${key} tidak dikenal.`);
    if (seen.has(key))
      throw new ApiQueryError(`Parameter ${key} hanya boleh satu kali.`);
    seen.add(key);
  }
  const since = params.has("since") ? parseInstant(params.get("since") ?? "", "since") : null;
  const until = params.has("until") ? parseInstant(params.get("until") ?? "", "until") : null;
  if (since && until && since >= until)
    throw new ApiQueryError("Parameter since harus lebih awal dari until.");
  let limit = DEFAULT_TRANSACTION_LIMIT;
  if (params.has("limit")) {
    const raw = params.get("limit") ?? "";
    limit = /^\d{1,3}$/.test(raw) ? Number(raw) : 0;
    if (limit < 1 || limit > MAX_TRANSACTION_LIMIT)
      throw new ApiQueryError(
        `Parameter limit harus angka 1–${MAX_TRANSACTION_LIMIT}.`,
      );
  }
  return { since, until, limit };
}
export interface TargetRow {
  id: string;
  templateId: string;
  name: string;
  targetOn: Date;
  plannedAmount: number;
  actualAmount: number | null;
  paidAt: Date | null;
}
export interface ExtraRow {
  id: string;
  name: string;
  amount: number;
  note: string | null;
  spentOn: Date;
  createdAt: Date;
}
export interface ApiTransaction {
  id: string;
  at: string;
  date: string;
  type: "out";
  kind: "routine" | "extra";
  amount: number;
  allocationId: string | null;
  name: string;
  note: string | null;
}
interface Timed {
  time: number;
  item: ApiTransaction;
}
function timedTransactions(
  targets: readonly TargetRow[],
  extras: readonly ExtraRow[],
): Timed[] {
  const rows: Timed[] = [];
  for (const target of targets) {
    if (target.paidAt === null || target.actualAmount === null) continue;
    rows.push({
      time: target.paidAt.getTime(),
      item: {
        id: target.id,
        at: toJakartaIso(target.paidAt),
        date: dayKey(target.targetOn),
        type: "out",
        kind: "routine",
        amount: target.actualAmount,
        allocationId: target.templateId,
        name: target.name,
        note: null,
      },
    });
  }
  for (const extra of extras)
    rows.push({
      time: extra.createdAt.getTime(),
      item: {
        id: extra.id,
        at: toJakartaIso(extra.createdAt),
        date: dayKey(extra.spentOn),
        type: "out",
        kind: "extra",
        amount: extra.amount,
        allocationId: null,
        name: extra.name,
        note: extra.note,
      },
    });
  return rows.sort(
    (a, b) => b.time - a.time || (a.item.id < b.item.id ? 1 : a.item.id > b.item.id ? -1 : 0),
  );
}
export function mergeTransactions(
  targets: readonly TargetRow[],
  extras: readonly ExtraRow[],
  limit: number,
) {
  const rows = timedTransactions(targets, extras);
  return { items: rows.slice(0, limit).map((row) => row.item), hasMore: rows.length > limit };
}
export interface SummaryCycle {
  id: string;
  startsOn: Date;
  endsOn: Date;
  depositAmount: number;
  dailyTargets: readonly TargetRow[];
  extraExpenses: readonly ExtraRow[];
}
export interface SummarySavings {
  // Bagian periode berjalan: setoran bersih dan jatah nabung yang disisihkan.
  cycle: { saved: number; reserved: number } | null;
  totalSaved: number;
  perDayToday: number;
  goals: readonly {
    id: string; name: string; targetAmount: number; saved: number;
    targetOn: string; dueToday: number; status: string;
  }[];
}

export function buildSummary(cycle: SummaryCycle | null, now = new Date(), savings?: SummarySavings) {
  const today = todayKey(now);
  const savingsBlock = savings
    ? {
        totalSaved: savings.totalSaved,
        perDayToday: savings.perDayToday,
        goals: savings.goals.map((goal) => ({ ...goal })),
      }
    : null;
  const base = { asOf: toJakartaIso(now), currency: "IDR" as const, savings: savingsBlock };
  if (!cycle)
    return {
      ...base,
      balance: null,
      period: null,
      budget: null,
      allocations: [],
      extraExpense: { spent: 0, count: 0 },
      today: { date: today, inflow: 0, outflow: 0 },
      recent: [],
    };
  const budget = calculateBudget({
    depositAmount: cycle.depositAmount,
    startsOn: dayKey(cycle.startsOn),
    endsOn: dayKey(cycle.endsOn),
    today,
    targets: cycle.dailyTargets,
    extras: cycle.extraExpenses,
    savings: savings?.cycle ?? undefined,
  });
  const allocations = new Map<
    string,
    { id: string; name: string; allocated: number; spent: number; remaining: number }
  >();
  for (const target of cycle.dailyTargets) {
    const entry = allocations.get(target.templateId) ?? {
      id: target.templateId,
      name: target.name,
      allocated: 0,
      spent: 0,
      remaining: 0,
    };
    entry.name = target.name;
    entry.allocated += target.plannedAmount;
    if (target.paidAt !== null) entry.spent += target.actualAmount ?? 0;
    entry.remaining = entry.allocated - entry.spent;
    allocations.set(target.templateId, entry);
  }
  const outflow =
    cycle.dailyTargets
      .filter((target) => target.paidAt !== null && dayKey(target.targetOn) === today)
      .reduce((total, target) => total + (target.actualAmount ?? 0), 0) +
    cycle.extraExpenses
      .filter((extra) => dayKey(extra.spentOn) === today)
      .reduce((total, extra) => total + extra.amount, 0);
  return {
    ...base,
    balance: budget.balance,
    period: {
      id: cycle.id,
      start: dayKey(cycle.startsOn),
      end: dayKey(new Date(cycle.endsOn.getTime() - DAY_MS)),
    },
    budget: {
      deposit: cycle.depositAmount,
      planned: budget.planned,
      spent: budget.spent,
      routineSpent: budget.paid,
      remainingTarget: budget.remainingTarget,
      safePerDay: budget.safePerDay,
      remainingDays: budget.remainingDays,
      completedTargets: budget.completed,
      targetCount: budget.targetCount,
      savedThisPeriod: budget.saved,
      savingsReserved: budget.reserved,
    },
    allocations: [...allocations.values()],
    extraExpense: { spent: budget.extra, count: cycle.extraExpenses.length },
    today: { date: today, inflow: 0, outflow },
    recent: mergeTransactions(
      cycle.dailyTargets,
      cycle.extraExpenses,
      SUMMARY_RECENT_LIMIT,
    ).items,
  };
}
