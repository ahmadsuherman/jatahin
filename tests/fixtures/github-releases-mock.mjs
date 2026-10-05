import { readFileSync } from "node:fs";
import { join } from "node:path";
import { sourceFiles, blobHash } from "../../scripts/verify-release-source.mjs";

const originalFetch = globalThis.fetch;
const current = "a".repeat(40), older = "b".repeat(40), future = "c".repeat(40), tree = "d".repeat(40);
const tag = (name, sha) => ({ name, commit: { sha } });
const release = (tag_name, body, extra = {}) => ({
  tag_name, name: tag_name === "v1.0.0" ? "Budget harian, ditemani Kiki" : "Catatan pengujian",
  body, published_at: "2026-10-06T00:00:00Z", draft: false, prerelease: false, ...extra,
});

globalThis.fetch = async (input, options) => {
  const value = input instanceof Request ? input.url : String(input);
  if (!value.startsWith("https://api.github.com/repos/test-owner/jatahin/")) return originalFetch(input, options);
  const url = new URL(value);
  if (url.pathname.endsWith("/tags")) return Response.json([
    tag("v2.0.0", future), tag("v1.0.0", current), tag("v0.9.0", older),
  ]);
  if (url.pathname.endsWith("/releases")) return Response.json([
    release("v2.0.0", "Belum dideploy"),
    release("v1.0.0", readFileSync(join(process.cwd(), "releases/v1.0.0.md"), "utf8")),
    release("v0.9.0", '<script>window.__changelogInjected=true</script>\n\n[tautan](javascript:alert(1))'),
    release("v0.8.0", "Draft tidak boleh muncul", { draft: true }),
  ]);
  if (url.pathname.includes("/git/commits/")) return Response.json({ tree: { sha: tree } });
  if (url.pathname.includes("/git/trees/")) return Response.json({ truncated: false, tree: sourceFiles(process.cwd()).map((path) => ({
    path, type: "blob", sha: blobHash(readFileSync(join(process.cwd(), path))),
  })) });
  if (url.pathname.includes("/compare/")) return Response.json({ status: "ahead" });
  throw new Error("Endpoint fixture GitHub tidak dikenali.");
};
