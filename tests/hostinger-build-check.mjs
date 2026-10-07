import { execFileSync, spawn } from "node:child_process";
import { constants, copyFileSync, cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { tmpdir } from "node:os";
import { pathToFileURL } from "node:url";

const workspace = process.cwd();
const directory = mkdtempSync(join(tmpdir(), "jatahin-hostinger-build-"));
const artifacts = join(workspace, "artifacts/release-verification");
let server;

try {
  mkdirSync(artifacts, { recursive: true });
  const paths = execFileSync("git", ["ls-files", "-z", "--cached", "--others", "--exclude-standard"], { encoding: "utf8" }).split("\0").filter(Boolean);
  for (const path of paths) {
    if (path.startsWith(".env") || !existsSync(join(workspace, path))) continue;
    mkdirSync(dirname(join(directory, path)), { recursive: true });
    copyFileSync(join(workspace, path), join(directory, path));
  }
  console.log("Menyalin dependensi ke folder build terpisah.");
  cpSync(join(workspace, "node_modules"), join(directory, "node_modules"), {
    recursive: true, verbatimSymlinks: true, mode: constants.COPYFILE_FICLONE,
  });
  renameSync(join(directory, "next.config.ts"), join(directory, "6ac4b6247d6eb.next.config.ts"));
  const originalPath = join(directory, "6ac4b6247d6eb.next.config.ts");
  const original = readFileSync(originalPath);
  if (original.at(-1) !== 10) throw new Error("Fixture konfigurasi asli harus memiliki newline terakhir.");
  writeFileSync(originalPath, original.subarray(0, -1));
  copyFileSync(join(directory, "tests/fixtures/hostinger-next.config.txt"), join(directory, "next.config.ts"));
  const preload = join(directory, "hostinger-build-fixture.mjs");
  writeFileSync(preload, `import './tests/fixtures/github-releases-mock.mjs';
import { readFileSync } from 'node:fs';
import { blobHash } from './scripts/verify-release-source.mjs';
const fixtureFetch = globalThis.fetch;
globalThis.fetch = async (input, options) => {
  const response = await fixtureFetch(input, options);
  const url = input instanceof Request ? input.url : String(input);
  if (url.startsWith('https://api.github.com/repos/test-owner/jatahin/git/trees/')) {
    const data = await response.json();
    data.tree = data.tree.map(entry => entry.path === 'next.config.ts'
      ? { ...entry, sha: blobHash(Buffer.concat([readFileSync('6ac4b6247d6eb.next.config.ts'), Buffer.from('\\n')])) } : entry);
    return Response.json(data);
  }
  return response;
};
`);
  const env = {
    ...process.env, NODE_ENV: "production", NODE_OPTIONS: `--import ${pathToFileURL(preload).href}`,
    SITE_URL: "https://jatahin.example", GITHUB_REPOSITORY: "test-owner/jatahin", GITHUB_TOKEN: "",
    APP_RELEASE_TAG: "v1.0.0", APP_RELEASE_COMMIT: "a".repeat(40),
    DATABASE_URL: "mysql://test_only:test_only@127.0.0.1:1/test_only",
    AUTH_SECRET: "isolated-build-test-secret-0123456789",
    AUTH_GOOGLE_ID: "isolated-build-test", AUTH_GOOGLE_SECRET: "isolated-build-test",
    AUTH_URL: "http://127.0.0.1:3158", AUTH_TRUST_HOST: "true", NEXT_TELEMETRY_DISABLED: "1",
  };
  console.log("Build produksi dengan pembungkus Hostinger dan API GitHub fixture.");
  let output = "";
  const build = spawn("npm", ["run", "build"], { cwd: directory, env, stdio: ["ignore", "pipe", "pipe"] });
  for (const stream of [build.stdout, build.stderr]) stream.on("data", (data) => { output += data; process.stdout.write(data); });
  const code = await new Promise((resolve, reject) => { build.on("error", reject); build.on("exit", resolve); });
  writeFileSync(join(artifacts, "hostinger-build.log"), output);
  if (code !== 0) throw new Error(`Build gagal dengan exit code ${code}.`);
  const standalone = join(directory, ".next/standalone");
  cpSync(join(directory, "public"), join(standalone, "public"), { recursive: true });
  cpSync(join(directory, ".next/static"), join(standalone, ".next/static"), { recursive: true });
  server = spawn(process.execPath, [join(standalone, "server.js")], {
    cwd: standalone, env: { ...env, NODE_OPTIONS: "", HOSTNAME: "127.0.0.1", PORT: "3158" }, stdio: "ignore",
  });
  let response;
  for (let attempt = 0; attempt < 100; attempt++) {
    if (server.exitCode !== null) throw new Error("Server standalone gagal dijalankan.");
    try { response = await fetch("http://127.0.0.1:3158/sw.js"); if (response.status === 200) break; } catch {}
    await new Promise((resolve) => setTimeout(resolve, 200));
  }
  if (response?.status !== 200) throw new Error("Service worker tidak dapat diakses setelah build.");
  const checks = {
    build: true, standalone: true, serviceWorkerStatus: response.status,
    serviceWorkerAllowed: response.headers.get("service-worker-allowed"),
    contentType: response.headers.get("content-type"), cacheControl: response.headers.get("cache-control"),
    nosniff: response.headers.get("x-content-type-options"), poweredByAbsent: !response.headers.has("x-powered-by"),
  };
  if (checks.serviceWorkerAllowed !== "/" || checks.nosniff !== "nosniff" || !checks.poweredByAbsent || !checks.cacheControl?.includes("no-store"))
    throw new Error("Header konfigurasi asli tidak dipertahankan.");
  writeFileSync(join(artifacts, "hostinger-build-checks.json"), `${JSON.stringify(checks, null, 2)}\n`);
  console.log(JSON.stringify(checks));
} catch (error) {
  console.error(error instanceof Error ? error.message : "Build fixture gagal.");
  process.exitCode = 1;
} finally {
  if (server && server.exitCode === null) {
    server.kill("SIGTERM");
    await new Promise((resolve) => server.once("exit", resolve));
  }
  rmSync(directory, { recursive: true, force: true });
}
