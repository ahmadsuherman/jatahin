import {timingSafeEqual} from "node:crypto";
import {flushActivityQueue,activityConfigured} from "@/server/activity/reporter";
export const runtime="nodejs";
export async function GET(request:Request) {
  const secret=process.env.ACTIVITY_INGEST_SECRET;
  const supplied=request.headers.get("authorization")?.replace(/^Bearer /,"")||"";
  if(!secret||Buffer.byteLength(secret)!==Buffer.byteLength(supplied)||!timingSafeEqual(Buffer.from(secret),Buffer.from(supplied)))
    return Response.json({error:"Tidak diizinkan."},{status:401});
  if(!activityConfigured())return Response.json({error:"Pencatatan belum dikonfigurasi."},{status:503});
  return Response.json(await flushActivityQueue());
}
