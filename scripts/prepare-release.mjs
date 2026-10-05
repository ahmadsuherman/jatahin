import { execFileSync } from "node:child_process";
import { mkdirSync, writeFileSync, renameSync, existsSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
import {
  releaseTagSchema, commitSchema, compareReleaseTags, developmentSnapshot, orderedSnapshot,
} from "../src/domain/app-release.ts";
import { githubClient, repositorySchema } from "./github-releases.mjs";
import { verifyArchive } from "./verify-release-source.mjs";

function publicBuild(env) {
  if (!env.SITE_URL?.trim()) return false;
  try {
    const url = new URL(env.SITE_URL.trim());
    return !["localhost", "127.0.0.1", "0.0.0.0", "[::1]"].includes(url.hostname) && !url.hostname.endsWith(".localhost");
  } catch { throw new Error("SITE_URL tidak valid."); }
}

export function checkoutInfo(cwd = process.cwd()) {
  const git = (args) => {
    try { return execFileSync("git", args, { cwd, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim(); }
    catch { return null; }
  };
  const sha = git(["rev-parse", "HEAD"]);
  const commit = commitSchema.safeParse(sha).success ? sha : null;
  const tags = (git(["tag", "--points-at", "HEAD"]) ?? "").split("\n").filter((tag) => releaseTagSchema.safeParse(tag).success);
  const status = git(["status", "--porcelain", "--untracked-files=normal"]);
  const origin = git(["remote", "get-url", "origin"]) ?? "";
  const repository = origin.match(/^(?:https:\/\/github\.com\/|git@github\.com:)([^?#]+?)(?:\.git)?$/)?.[1] ?? null;
  return { commit, tags, dirty: status !== null && status.length > 0, repository };
}

export async function prepareSnapshot({ env, checkout, development = false, clientFactory = githubClient, archiveVerifier = verifyArchive, cwd = process.cwd() }) {
  if (development) return developmentSnapshot(checkout.commit);
  const configuredTag = env.APP_RELEASE_TAG?.trim();
  if (configuredTag && !releaseTagSchema.safeParse(configuredTag).success)
    throw new Error("APP_RELEASE_TAG harus berupa tag stabil seperti v1.0.0.");
  const candidates = [...checkout.tags].sort((a, b) => compareReleaseTags(b, a));
  if (!configuredTag && (checkout.dirty || (!checkout.commit && !env.APP_RELEASE_COMMIT))) {
    if (publicBuild(env))
      throw new Error("Build publik memerlukan checkout bersih bertag atau APP_RELEASE_TAG dari rilis yang dideploy.");
    return developmentSnapshot(checkout.commit);
  }
  const repository = repositorySchema.safeParse(env.GITHUB_REPOSITORY?.trim() || checkout.repository);
  const selectedTag = configuredTag || candidates[0];
  if (!selectedTag && !env.GITHUB_TOKEN && !publicBuild(env)) return developmentSnapshot(checkout.commit);
  if (!selectedTag && !repository.success) return developmentSnapshot(checkout.commit);
  if (!repository.success) throw new Error("Isi GITHUB_REPOSITORY dengan OWNER/REPO.");
  const client = clientFactory(repository.data, env.GITHUB_TOKEN?.trim());
  const tags = await client.tags();
  const expectedCommit = checkout.commit || env.APP_RELEASE_COMMIT?.trim() || null;
  if (checkout.commit && env.APP_RELEASE_COMMIT && env.APP_RELEASE_COMMIT.trim() !== checkout.commit)
    throw new Error("APP_RELEASE_COMMIT berbeda dari checkout build.");
  if (expectedCommit && !commitSchema.safeParse(expectedCommit).success)
    throw new Error("APP_RELEASE_COMMIT harus berupa commit SHA lengkap (40 karakter).");
  const selected = selectedTag ? tags.find((tag) => tag.name === selectedTag)
    : tags.filter((tag) => tag.commit.sha === expectedCommit).sort((a, b) => compareReleaseTags(b.name, a.name))[0];
  if (!selected) {
    if (selectedTag || publicBuild(env)) throw new Error("Tag rilis belum ditemukan pada commit build di GitHub. Push tag sebelum build.");
    return developmentSnapshot(checkout.commit);
  }
  if (expectedCommit && selected.commit.sha !== expectedCommit)
    throw new Error("Tag GitHub tidak menunjuk commit build. Deploy commit tag tersebut atau koreksi APP_RELEASE_TAG.");
  if (checkout.dirty) throw new Error("Build rilis memerlukan checkout bersih. Commit perubahan sebelum memberi tag.");
  if (!checkout.commit) await archiveVerifier(client, selected.commit.sha, cwd);
  const published = await client.releases();
  const releases = [];
  for (const tag of tags.filter((tag) => compareReleaseTags(tag.name, selected.name) <= 0)) {
    const release = published.find((item) => item.tag_name === tag.name);
    if (tag.name !== selected.name && !release) continue;
    if (!await client.ancestor(tag.commit.sha, selected.commit.sha)) continue;
    releases.push({
      tag: tag.name, title: release?.name?.trim().slice(0, 160) || "Pembaruan Jatahin",
      publishedAt: release?.published_at ?? null, notes: release?.body?.trim().slice(0, 20_000) || "",
    });
  }
  return orderedSnapshot({ version: selected.name, commit: selected.commit.sha, releases });
}

export function writeSnapshot(snapshot, path) {
  const target = resolve(path);
  mkdirSync(dirname(target), { recursive: true });
  const temporary = `${target}.${process.pid}.tmp`;
  writeFileSync(temporary, `${JSON.stringify(orderedSnapshot(snapshot), null, 2)}\n`, { mode: 0o644 });
  renameSync(temporary, target);
}

async function main() {
  const target = "src/generated/releases.json";
  if (process.argv.includes("--initialize")) {
    if (!existsSync(target)) writeSnapshot(developmentSnapshot(), target);
    return;
  }
  const development = process.argv.includes("--development");
  const require = createRequire(import.meta.url);
  require("@next/env").loadEnvConfig(process.cwd(), development);
  const snapshot = await prepareSnapshot({ env: process.env, checkout: checkoutInfo(), development });
  writeSnapshot(snapshot, target);
  console.log(`Versi Jatahin: ${snapshot.version ?? "pengembangan"}; ${snapshot.releases.length} catatan rilis.`);
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().catch((error) => { console.error(error instanceof Error ? error.message : "Persiapan rilis gagal."); process.exitCode = 1; });
}
