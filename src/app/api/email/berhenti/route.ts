import { emailTokenUser } from "@/lib/email-token";
import { setEmailOptOut } from "@/server/email/campaigns";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
const tokenOf = (request: Request) => new URL(request.url).searchParams.get("t") ?? "";

/** Tombol "Berhenti berlangganan" bawaan Gmail dan Apple Mail (RFC 8058). */
export async function POST(request: Request) {
  const userId = emailTokenUser(tokenOf(request));
  if (!userId) return Response.json({ error: "Tautan tidak berlaku." }, { status: 400 });
  await setEmailOptOut(userId, true);
  return Response.json({ ok: true }, { headers: { "Cache-Control": "no-store" } });
}
/** Membuka tautan saja tidak mengubah apa pun, karena pemindai email membuka semua tautan. */
export function GET(request: Request) {
  const token = tokenOf(request);
  return new Response(null, { status: 303, headers: { Location: emailTokenUser(token) ? `/berhenti-email/${token}` : "/" } });
}
