import { z } from "zod";
import { commitSchema, releaseTagSchema } from "../src/domain/app-release.ts";

export const repositorySchema = z.string().max(200).regex(/^[A-Za-z0-9][A-Za-z0-9_-]*\/[A-Za-z0-9][A-Za-z0-9_.-]*$/);
const tagSchema = z.object({ name: z.string(), commit: z.object({ sha: commitSchema }) });
const releaseSchema = z.object({
  tag_name: z.string(), name: z.string().nullable(), body: z.string().nullable(),
  published_at: z.iso.datetime().nullable(), draft: z.boolean(), prerelease: z.boolean(),
});

export function githubClient(repository, token, fetcher = fetch) {
  repositorySchema.parse(repository);
  const root = `https://api.github.com/repos/${repository}`;
  async function read(path, schema) {
    let response;
    try {
      response = await fetcher(`${root}${path}`, {
        headers: {
          Accept: "application/vnd.github+json", "X-GitHub-Api-Version": "2022-11-28",
          "User-Agent": "Jatahin-release-build",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        redirect: "error", signal: AbortSignal.timeout(15_000),
      });
    } catch { throw new Error("GitHub tidak dapat dihubungi. Coba ulang build."); }
    if (!response.ok)
      throw new Error(`GitHub merespons HTTP ${response.status}. Periksa GITHUB_REPOSITORY dan GITHUB_TOKEN (Contents: Read-only).`);
    try { return schema.parse(await response.json()); }
    catch { throw new Error("Data rilis GitHub tidak sesuai format yang diharapkan."); }
  }
  async function all(path, schema) {
    const items = [];
    for (let page = 1; page <= 10; page++) {
      const entries = await read(`${path}?per_page=100&page=${page}`, z.array(schema));
      items.push(...entries);
      if (entries.length < 100) return items;
    }
    throw new Error("Riwayat GitHub melebihi batas 1000 entri. Perbarui batas pagination sebelum build.");
  }
  return {
    async tags() { return (await all("/tags", tagSchema)).filter((tag) => releaseTagSchema.safeParse(tag.name).success); },
    async releases() {
      return (await all("/releases", releaseSchema)).filter((release) =>
        !release.draft && !release.prerelease && release.published_at && releaseTagSchema.safeParse(release.tag_name).success);
    },
    async ancestor(base, head) {
      if (base === head) return true;
      const result = await read(`/compare/${commitSchema.parse(base)}...${commitSchema.parse(head)}`, z.object({
        status: z.enum(["ahead", "behind", "identical", "diverged"]),
      }));
      return result.status === "ahead" || result.status === "identical";
    },
    async sourceTree(commit) {
      const reference = await read(`/git/commits/${commitSchema.parse(commit)}`, z.object({ tree: z.object({ sha: commitSchema }) }));
      const result = await read(`/git/trees/${reference.tree.sha}?recursive=1`, z.object({
        truncated: z.boolean(), tree: z.array(z.object({
          path: z.string().max(1000).refine((path) => !path.startsWith("/") && !path.split("/").includes("..") && !path.includes("\\")),
          type: z.enum(["blob", "tree", "commit"]), sha: commitSchema,
        })).max(100_000),
      }));
      if (result.truncated) throw new Error("Tree GitHub terpotong. Build dibatalkan agar versi tetap akurat.");
      return result.tree;
    },
  };
}
