import { ApiQueryError, mergeTransactions, parseTransactionQuery, toJakartaIso } from "@/domain/api-v1";
import { apiJson, apiMethodNotAllowed, apiTransactions, apiUnauthorized, apiUser } from "@/server/api/v1";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const user = await apiUser(request);
    if (!user) return apiUnauthorized();
    const query = parseTransactionQuery(new URL(request.url).searchParams);
    const { targets, extras } = await apiTransactions(user.id, query);
    const { items, hasMore } = mergeTransactions(targets, extras, query.limit);
    return apiJson({
      asOf: toJakartaIso(new Date()),
      currency: "IDR",
      since: query.since ? toJakartaIso(query.since) : null,
      until: query.until ? toJakartaIso(query.until) : null,
      limit: query.limit,
      count: items.length,
      hasMore,
      transactions: items,
    });
  } catch (error) {
    if (error instanceof ApiQueryError)
      return apiJson({ error: "invalid_query", message: error.message }, 400);
    console.error("API transactions gagal.");
    return apiJson({ error: "server_error", message: "Data belum bisa dibaca. Coba lagi sebentar." }, 500);
  }
}

export const POST = apiMethodNotAllowed;
export const PUT = apiMethodNotAllowed;
export const PATCH = apiMethodNotAllowed;
export const DELETE = apiMethodNotAllowed;
