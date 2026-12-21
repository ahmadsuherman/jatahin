import { llmsTxt } from "@/features/public/agent-docs";
import { siteUrl } from "@/lib/seo";

export const dynamic = "force-dynamic";

export function GET() {
  return new Response(llmsTxt(siteUrl), {
    headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "public, max-age=3600" },
  });
}
