import { buildSummary } from "@/domain/api-v1";
import { apiActiveCycle, apiJson, apiMethodNotAllowed, apiUnauthorized, apiUser } from "@/server/api/v1";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const user = await apiUser(request);
    if (!user) return apiUnauthorized();
    if (new URL(request.url).searchParams.size > 0)
      return apiJson({ error: "invalid_query", message: "Endpoint ini tidak menerima parameter." }, 400);
    return apiJson(buildSummary(await apiActiveCycle(user.id)));
  } catch {
    console.error("API summary gagal.");
    return apiJson({ error: "server_error", message: "Data belum bisa dibaca. Coba lagi sebentar." }, 500);
  }
}

export const POST = apiMethodNotAllowed;
export const PUT = apiMethodNotAllowed;
export const PATCH = apiMethodNotAllowed;
export const DELETE = apiMethodNotAllowed;
