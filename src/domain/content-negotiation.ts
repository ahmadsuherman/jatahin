/**
 * Menentukan apakah klien lebih memilih Markdown daripada HTML dari header Accept.
 * Browser biasa (text/html,...,*\/*;q=0.8) tetap mendapat HTML.
 */
export function prefersMarkdown(accept: string | null | undefined) {
  if (!accept) return false;
  let markdown = 0;
  let html = 0;
  for (const range of accept.split(",")) {
    const [type, ...params] = range.trim().toLowerCase().split(";").map((part) => part.trim());
    const qParam = params.find((param) => param.startsWith("q="));
    const q = qParam ? Number(qParam.slice(2)) : 1;
    if (!Number.isFinite(q) || q < 0 || q > 1) continue;
    if (type === "text/markdown" || type === "text/x-markdown") markdown = Math.max(markdown, q);
    else if (type === "text/html" || type === "application/xhtml+xml") html = Math.max(html, q);
  }
  return markdown > 0 && markdown >= html;
}
