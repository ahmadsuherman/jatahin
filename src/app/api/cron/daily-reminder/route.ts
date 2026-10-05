import { z } from "zod";
import { cronAuthorized, pushConfig } from "@/lib/push-env";
import { dispatchDailyReminders } from "@/server/notifications/daily-reminder";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;
const respond = (data: object, status = 200) => Response.json(data, {
  status, headers: { "Cache-Control": "no-store" },
});

export async function POST(request: Request) {
  if (!cronAuthorized(request.headers.get("authorization")))
    return respond({ error: "Unauthorized" }, 401);
  if (!pushConfig()) return respond({ error: "Layanan notifikasi belum dikonfigurasi." }, 503);
  if (!z.strictObject({}).safeParse(Object.fromEntries(new URL(request.url).searchParams)).success || (await request.text()).trim())
    return respond({ error: "Permintaan tidak valid." }, 400);
  try {
    return respond(await dispatchDailyReminders());
  } catch {
    console.error("Pengiriman pengingat gagal.");
    return respond({ error: "Pengiriman belum selesai. Jalankan ulang melalui scheduler." }, 500);
  }
}
