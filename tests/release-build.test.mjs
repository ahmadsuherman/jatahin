import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { execFileSync } from "node:child_process";
import { prepareSnapshot, writeSnapshot, checkoutInfo } from "../scripts/prepare-release.mjs";
import { githubClient } from "../scripts/github-releases.mjs";
import { sourceFiles, blobHash, verifyArchive } from "../scripts/verify-release-source.mjs";
import "./hostinger-release.test.mjs";
import "./selector-parser-security.test.mjs";

const sha = "a".repeat(40), older = "b".repeat(40), unrelated = "c".repeat(40);
const tag = (name, commit = sha) => ({ name, commit: { sha: commit } });
const release = (name, fields = {}) => ({
  tag_name: name, name: "Pembaruan", body: "- Fitur baru", published_at: "2026-10-06T00:00:00Z",
  draft: false, prerelease: false, ...fields,
});
const checkout = { commit: sha, tags: ["v1.0.0"], dirty: false, repository: "test-owner/jatahin" };
const fixtureClient = (tags = [tag("v1.0.0")], releases = [release("v1.0.0")]) => ({
  tags: async () => tags, releases: async () => releases, ancestor: async (base) => base !== unrelated,
});

test("build memilih tag commit sendiri dan tidak mengikuti latest GitHub yang belum dideploy", async () => {
  const snapshot = await prepareSnapshot({ env: {}, checkout, clientFactory: () => fixtureClient(
    [tag("v2.0.0", older), tag("v1.0.0"), tag("v0.9.0", older), tag("v0.8.0", unrelated)],
    [release("v2.0.0"), release("v1.0.0"), release("v0.9.0"), release("v0.8.0")],
  ) });
  assert.equal(snapshot.version, "v1.0.0");
  assert.deepEqual(snapshot.releases.map((item) => item.tag), ["v1.0.0", "v0.9.0"]);
});

test("tag annotated atau tag yang belum ada di clone bisa ditemukan lewat commit API GitHub", async () => {
  const snapshot = await prepareSnapshot({ env: { GITHUB_TOKEN: "test-only" }, checkout: { ...checkout, tags: [] }, clientFactory: () => fixtureClient() });
  assert.equal(snapshot.version, "v1.0.0");
});

test("arsip Hostinger tanpa Git menerima tag eksplisit dan memvalidasi SHA bila tersedia", async () => {
  const snapshot = await prepareSnapshot({
    env: { APP_RELEASE_TAG: "v1.0.0", GITHUB_REPOSITORY: "test-owner/jatahin", APP_RELEASE_COMMIT: sha },
    checkout: { commit: null, tags: [], dirty: false, repository: null }, clientFactory: () => fixtureClient(), archiveVerifier: async () => {},
  });
  assert.equal(snapshot.commit, sha);
  await assert.rejects(prepareSnapshot({
    env: { APP_RELEASE_TAG: "v1.0.0", APP_RELEASE_COMMIT: older },
    checkout: { ...checkout, commit: null }, clientFactory: () => fixtureClient(),
  }), /commit build/);
});

test("arsip tanpa Git harus cocok dengan blob source tag, bukan hanya nomor versi environment", async () => {
  const directory = mkdtempSync(join(tmpdir(), "jatahin-archive-test-"));
  try {
    const file = join(directory, "package.json");
    writeFileSync(file, '{"name":"test-only"}');
    const expected = [{ path: "package.json", type: "blob", sha: blobHash(readFileSync(file)) }];
    const client = { sourceTree: async () => expected };
    assert.deepEqual(sourceFiles(directory), ["package.json"]);
    await verifyArchive(client, sha, directory);
    writeFileSync(file, '{"name":"changed"}');
    await assert.rejects(verifyArchive(client, sha, directory), /Isi source/);
    await assert.rejects(verifyArchive({ sourceTree: async () => [] }, sha, directory), /File source/);
  } finally { rmSync(directory, { recursive: true, force: true }); }
});

test("tag hilang, tag commit lain dan prerelease menolak build rilis", async () => {
  for (const [env, info, tags, expected] of [
    [{ APP_RELEASE_TAG: "v9.0.0" }, checkout, [tag("v1.0.0")], /belum ditemukan/],
    [{ APP_RELEASE_TAG: "v1.0.0" }, checkout, [tag("v1.0.0", older)], /commit build/],
    [{ APP_RELEASE_TAG: "v1.0.0-rc.1" }, checkout, [], /stabil/],
  ]) await assert.rejects(prepareSnapshot({ env, checkout: info, clientFactory: () => fixtureClient(tags) }), expected);
});

test("development tidak menghubungi GitHub dan tidak mengarang versi", async () => {
  const clientFactory = () => { throw new Error("Tidak boleh dipanggil"); };
  assert.equal((await prepareSnapshot({ env: {}, checkout, development: true, clientFactory })).version, null);
  assert.equal((await prepareSnapshot({ env: {}, checkout: { ...checkout, dirty: true }, clientFactory })).version, null);
  assert.equal((await prepareSnapshot({ env: { SITE_URL: "http://localhost:3000" }, checkout: { ...checkout, tags: [] }, clientFactory })).version, null);
  await assert.rejects(prepareSnapshot({ env: { SITE_URL: "https://jatahin.example" }, checkout: { ...checkout, commit: null }, clientFactory }), /Build publik/);
  await assert.rejects(prepareSnapshot({ env: { SITE_URL: "https://jatahin.example" }, checkout: { ...checkout, tags: [] }, clientFactory: () => fixtureClient([]) }), /Tag rilis/);
});

test("checkout hosting yang kotor tetap menerima source asli dan menolak source berubah", async () => {
  const directory = mkdtempSync(join(tmpdir(), "jatahin-hosting-checkout-"));
  try {
    writeFileSync(join(directory, "package.json"), '{"name":"test-only"}');
    writeFileSync(join(directory, "README.md"), "Panduan sebelum deployment");
    const tree = [{ path: "package.json", type: "blob", sha: blobHash(readFileSync(join(directory, "package.json"))) }];
    const git = (args) => execFileSync("git", args, { cwd: directory, stdio: "ignore" });
    git(["init"]); git(["add", "."]);
    git(["-c", "user.name=Test", "-c", "user.email=test@example.invalid", "commit", "-m", "test fixture"]);
    const commit = checkoutInfo(directory).commit;
    const clientFactory = () => ({ ...fixtureClient([tag("v1.0.0", commit)]), sourceTree: async () => tree });
    writeFileSync(join(directory, "hosting-build.log"), "Generated deployment file");
    writeFileSync(join(directory, "README.md"), "Panduan diubah saat deployment");
    mkdirSync(join(directory, "src", "generated"), { recursive: true });
    writeFileSync(join(directory, "src", "generated", "releases.json"), "{}");
    const env = { SITE_URL: "https://jatahin.example", GITHUB_REPOSITORY: "test-owner/jatahin" };
    const info = checkoutInfo(directory);
    assert.equal(info.dirty, true);
    const snapshot = await prepareSnapshot({ env, checkout: info, clientFactory, cwd: directory });
    assert.equal(snapshot.version, "v1.0.0");
    assert.equal(snapshot.commit, commit);
    assert.equal((await prepareSnapshot({ env: { ...env, APP_RELEASE_TAG: "v1.0.0" }, checkout: info, clientFactory, cwd: directory })).version, "v1.0.0");
    writeFileSync(join(directory, "package.json"), '{"name":"changed"}');
    await assert.rejects(prepareSnapshot({ env, checkout: info, clientFactory, cwd: directory }), /Isi source.*package\.json/);
    writeFileSync(join(directory, "package.json"), '{"name":"test-only"}');
    writeFileSync(join(directory, "src", "uncommitted.ts"), 'export const value = "changed";');
    await assert.rejects(prepareSnapshot({ env, checkout: info, clientFactory, cwd: directory }), /Ditambahkan:.*src\/uncommitted\.ts/);
    rmSync(join(directory, "src", "uncommitted.ts"));
    rmSync(join(directory, "package.json"));
    await assert.rejects(prepareSnapshot({ env, checkout: info, clientFactory, cwd: directory }), /Dihapus:.*package\.json/);
  } finally { rmSync(directory, { recursive: true, force: true }); }
});

test("checkout kotor membatalkan build bila verifikasi source GitHub gagal", async () => {
  await assert.rejects(prepareSnapshot({
    env: { APP_RELEASE_TAG: "v1.0.0" }, checkout: { ...checkout, dirty: true },
    clientFactory: () => ({ ...fixtureClient(), sourceTree: async () => { throw new Error("GitHub tidak dapat dihubungi."); } }),
  }), /GitHub tidak dapat dihubungi/);
});

test("tag tanpa GitHub Release tetap benar dengan catatan dan tanggal kosong", async () => {
  const snapshot = await prepareSnapshot({ env: {}, checkout, clientFactory: () => fixtureClient([tag("v1.0.0")], []) });
  assert.equal(snapshot.releases[0].publishedAt, null);
  assert.equal(snapshot.releases[0].notes, "");
  await assert.rejects(prepareSnapshot({ env: { APP_RELEASE_COMMIT: older }, checkout, clientFactory: () => fixtureClient() }), /berbeda dari checkout/);
});

test("klien GitHub memfilter draft/prerelease, memvalidasi data dan tidak mengikuti redirect token", async () => {
  const requests = [];
  const client = githubClient("test-owner/jatahin", "test-only-secret", async (url, options) => {
    requests.push({ url, options });
    return Response.json(url.includes("/tags?") ? [tag("v1.0.0"), tag("v1.1.0-beta.1")]
      : [release("v1.0.0"), release("v1.1.0", { draft: true }), release("v1.2.0", { prerelease: true })]);
  });
  assert.equal((await client.tags()).length, 1);
  assert.equal((await client.releases()).length, 1);
  assert.equal(requests[0].options.redirect, "error");
  assert.equal(requests[0].options.headers.Authorization, "Bearer test-only-secret");
  assert.throws(() => githubClient("test-owner/jatahin/../../evil", ""));
  await assert.rejects(githubClient("test-owner/jatahin", "", async () => Response.json({ token: "test-only" }, { status: 404 })).tags(), /HTTP 404/);
  await assert.rejects(githubClient("test-owner/jatahin", "", async () => Response.json([{ name: "v1.0.0" }])).tags(), /format/);
  await assert.rejects(githubClient("test-owner/jatahin", "", async () => { throw new Error("test-only-secret"); }).tags(), (error) => !error.message.includes("test-only-secret"));
});

test("pagination membaca halaman berikutnya dan tidak memotong riwayat secara diam-diam", async () => {
  let calls = 0;
  const client = githubClient("test-owner/jatahin", "", async () => {
    calls++;
    return Response.json(calls === 1 ? Array.from({ length: 100 }, (_, i) => tag(`v1.0.${i}`)) : [tag("v1.0.100")]);
  });
  assert.equal((await client.tags()).length, 101);
  assert.equal(calls, 2);
});

test("snapshot atomik menyimpan field publik saja dan checkout mengenali tag annotated", () => {
  const directory = mkdtempSync(join(tmpdir(), "jatahin-release-test-"));
  try {
    const target = join(directory, "generated", "releases.json");
    writeSnapshot({ version: "v1.0.0", commit: sha, releases: [{ tag: "v1.0.0", title: "Pembaruan", notes: "", publishedAt: null }] }, target);
    assert.equal(JSON.parse(readFileSync(target, "utf8")).version, "v1.0.0");
    const git = (args) => execFileSync("git", args, { cwd: directory, stdio: "ignore" });
    git(["init"]); git(["add", "."]); git(["-c", "user.name=Test", "-c", "user.email=test@example.invalid", "commit", "-m", "test fixture"]);
    git(["-c", "user.name=Test", "-c", "user.email=test@example.invalid", "tag", "-a", "v1.0.0", "-m", "test fixture"]);
    git(["remote", "add", "origin", "https://github.com/test-owner/jatahin.git"]);
    assert.deepEqual(checkoutInfo(directory).tags, ["v1.0.0"]);
    assert.equal(checkoutInfo(directory).repository, "test-owner/jatahin");
    writeFileSync(join(directory, "uncommitted.txt"), "test-only");
    assert.equal(checkoutInfo(directory).dirty, true);
  } finally { rmSync(directory, { recursive: true, force: true }); }
});
