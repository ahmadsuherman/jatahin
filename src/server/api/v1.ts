import { db } from "../db";
import { parseDay, todayKey } from "@/lib/calendar";
import { apiTokenMatches, bearerToken, hashApiToken } from "@/domain/api-token";
const headers = {
  "Cache-Control": "no-store",
  "X-Content-Type-Options": "nosniff",
};
export function apiJson(data: object, status = 200, extra: Record<string, string> = {}) {
  return Response.json(data, { status, headers: { ...headers, ...extra } });
}
export function apiUnauthorized() {
  return apiJson(
    { error: "unauthorized", message: "Token API tidak ada, salah, atau sudah dicabut." },
    401,
    { "WWW-Authenticate": 'Bearer realm="jatahin-api"' },
  );
}
export function apiMethodNotAllowed() {
  return apiJson(
    { error: "method_not_allowed", message: "Endpoint ini hanya menerima GET." },
    405,
    { Allow: "GET, HEAD" },
  );
}
export async function apiUser(request: Request) {
  const token = bearerToken(request.headers.get("authorization"));
  if (!token) return null;
  const user = await db.user.findUnique({
    where: { apiTokenHash: hashApiToken(token) },
    select: { id: true, apiTokenHash: true, deactivatedAt: true },
  });
  return user && !user.deactivatedAt && apiTokenMatches(user.apiTokenHash, token) ? { id: user.id } : null;
}
const targetSelect = {
  id: true, templateId: true, name: true, targetOn: true,
  plannedAmount: true, actualAmount: true, paidAt: true,
} as const;
const extraSelect = {
  id: true, name: true, amount: true, note: true, spentOn: true, createdAt: true,
} as const;
export function apiActiveCycle(userId: string) {
  const today = parseDay(todayKey());
  return db.cycle.findFirst({
    where: { userId, startsOn: { lte: today }, endsOn: { gt: today } },
    select: {
      id: true, startsOn: true, endsOn: true, depositAmount: true,
      dailyTargets: {
        select: targetSelect,
        orderBy: [{ targetOn: "asc" }, { sortOrder: "asc" }, { id: "asc" }],
      },
      extraExpenses: { select: extraSelect, orderBy: [{ createdAt: "desc" }, { id: "desc" }] },
    },
  });
}
export async function apiTransactions(
  userId: string,
  query: { since: Date | null; until: Date | null; limit: number },
) {
  const range = {
    ...(query.since ? { gte: query.since } : {}),
    ...(query.until ? { lt: query.until } : {}),
  };
  const take = query.limit + 1;
  const [targets, extras] = await Promise.all([
    db.dailyTarget.findMany({
      where: { cycle: { userId }, paidAt: { not: null, ...range } },
      select: targetSelect,
      orderBy: [{ paidAt: "desc" }, { id: "desc" }],
      take,
    }),
    db.extraExpense.findMany({
      where: { cycle: { userId }, ...(query.since || query.until ? { createdAt: range } : {}) },
      select: extraSelect,
      orderBy: [{ createdAt: "desc" }, { id: "desc" }],
      take,
    }),
  ]);
  return { targets, extras };
}
