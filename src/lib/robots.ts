/** Ditulis manual karena MetadataRoute.Robots belum mendukung baris Content-Signal. */
export function robotsTxt(publicSite: boolean, origin: URL) {
  return [
    "User-agent: *",
    "Content-Signal: search=yes, ai-input=yes, ai-train=no",
    "Allow: /",
    "Disallow: /api/",
    "Disallow: /agent-markdown",
    ...(publicSite ? ["", `Sitemap: ${new URL("/sitemap.xml", origin).href}`] : []),
    "",
  ].join("\n");
}
