import { NextResponse, type NextRequest } from "next/server";
import { prefersMarkdown } from "@/domain/content-negotiation";
import {
  isMarkdownPath, markdownNegotiatedHeader, markdownPathHeader, markdownUrl, pathFromMarkdown,
} from "@/features/public/public-pages";

/** Menyajikan versi Markdown halaman publik untuk agen AI, lewat /x.md atau Accept: text/markdown. */
export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const fromUrl = pathFromMarkdown(pathname);
  const negotiated = !fromUrl && isMarkdownPath(pathname) && prefersMarkdown(request.headers.get("accept"));
  const markdownPath = fromUrl ?? (negotiated ? pathname : null);
  if (markdownPath) {
    // Route handler melihat URL asli, jadi path dikirim lewat header internal.
    const headers = new Headers(request.headers);
    headers.set(markdownPathHeader, markdownPath);
    headers.set(markdownNegotiatedHeader, negotiated ? "1" : "0");
    return NextResponse.rewrite(new URL("/agent-markdown", request.url), { request: { headers } });
  }
  const response = NextResponse.next();
  if (isMarkdownPath(pathname)) {
    response.headers.set("Link", `<${new URL(markdownUrl(pathname, request.nextUrl)).pathname}>; rel="alternate"; type="text/markdown"`);
  }
  return response;
}

export const config = {
  matcher: [
    "/", "/tentang", "/cara-pakai", "/kontak", "/kebijakan-privasi", "/syarat-ketentuan",
    "/index.md", "/tentang.md", "/cara-pakai.md", "/kontak.md", "/kebijakan-privasi.md", "/syarat-ketentuan.md",
  ],
};
