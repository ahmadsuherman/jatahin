import { isMarkdownPath, pageMarkdown } from "@/features/public/agent-docs";
import { markdownNegotiatedHeader, markdownPathHeader } from "@/features/public/public-pages";
import { siteUrl } from "@/lib/seo";

export const dynamic = "force-dynamic";

export function GET(request: Request) {
  const path = request.headers.get(markdownPathHeader) ?? "";
  // Respons hasil negosiasi Accept memakai URL HTML yang sama, jadi jangan disimpan cache bersama.
  const cacheControl = request.headers.get(markdownNegotiatedHeader) === "0" ? "public, max-age=300" : "private, no-store";
  if (!isMarkdownPath(path)) return new Response("Tidak ditemukan.\n", { status: 404, headers: { "Content-Type": "text/plain; charset=utf-8" } });
  return new Response(pageMarkdown(path, siteUrl), {
    headers: {
      "Content-Type": "text/markdown; charset=utf-8",
      "Cache-Control": cacheControl,
      Vary: "Accept",
      Link: `<${new URL(path, siteUrl).href}>; rel="canonical"`,
      "X-Robots-Tag": "noindex",
    },
  });
}
