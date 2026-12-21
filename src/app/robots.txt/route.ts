import { robotsTxt } from "@/lib/robots";
import { isPublicSite, siteUrl } from "@/lib/seo";

export const dynamic = "force-dynamic";

export function GET() {
  return new Response(robotsTxt(isPublicSite, siteUrl), {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
