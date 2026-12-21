import { createHash } from "node:crypto";
import { readdirSync, readFileSync, existsSync, lstatSync } from "node:fs";
import { join } from "node:path";

const roots = ["src", "public", "prisma", "scripts"];
const rootFiles = ["package.json", "package-lock.json", "next.config.ts", "next.config.js", "next.config.mjs", "tsconfig.json", "tailwind.config.ts", "tailwind.config.js", "postcss.config.mjs", "postcss.config.js", "prisma.config.ts", "eslint.config.mjs", ".npmrc"];
const tsIgnore = String.raw`(?:\/\/[ \t]*@ts-ignore[ \t]*\r?\n\s*)?`;
const hostingerWrappers = [
  // Format lama: import baseConfig from "./<hash>.next.config"; export default config;
  new RegExp([
    String.raw`^\s*import\s+type\s*\{\s*NextConfig\s*\}\s+from\s*(["'])next\1\s*;`,
    String.raw`import\s+baseConfig\s+from\s*(["'])\./(?<original>[a-f0-9]{8,64}\.next\.config)\2\s*;`,
    String.raw`const\s+config\s*:\s*NextConfig\s*=\s*\{\s*\.\.\.baseConfig\s*,\s*output\s*:\s*(["'])standalone\4\s*,?\s*\}\s*;`,
    String.raw`export\s+default\s+config\s*;\s*$`,
  ].join(String.raw`\s*`), "u"),
  // Format baru: const baseModule = require("./<hash>.next.config.ts"); module.exports = config;
  new RegExp([
    String.raw`^\s*import\s+type\s*\{\s*NextConfig\s*\}\s+from\s*(["'])next\1\s*;`,
    tsIgnore + String.raw`const\s+baseModule\s*=\s*require\(\s*(["'])\./(?<original>[a-f0-9]{8,64}\.next\.config)(?:\.ts)?\2\s*\)\s*;`,
    String.raw`const\s+baseConfig\s*:\s*NextConfig\s*=\s*baseModule\.default\s*\?\?\s*baseModule\s*;`,
    String.raw`const\s+config\s*:\s*NextConfig\s*=\s*\{\s*\.\.\.baseConfig\s*,\s*output\s*:\s*(["'])standalone\4\s*,?\s*\}\s*;`,
    tsIgnore + String.raw`module\.exports\s*=\s*config\s*;\s*$`,
  ].join(String.raw`\s*`), "u"),
];

function hostingerConfigIssue(contents, expectedHash, cwd) {
  const text = contents.toString("utf8");
  const originalName = hostingerWrappers.map((pattern) => pattern.exec(text)?.groups?.original).find(Boolean);
  if (!originalName) return "Pembungkus Hostinger tidak dikenali.";
  const original = join(cwd, `${originalName}.ts`);
  const label = JSON.stringify(`${originalName}.ts`);
  if (!existsSync(original)) return `Konfigurasi asli Hostinger tidak ditemukan: ${label}.`;
  if (!lstatSync(original).isFile()) return `Konfigurasi asli Hostinger harus berupa file biasa: ${label}.`;
  const source = readFileSync(original);
  if (blobHash(source) === expectedHash) return null;
  const alternate = source.at(-1) === 10 ? source.subarray(0, -1) : Buffer.concat([source, Buffer.from("\n")]);
  if (blobHash(alternate) === expectedHash) return null;
  return `Konfigurasi asli Hostinger berbeda dari tag: ${label} (hash aktual ${blobHash(source)}, hash tag ${expectedHash}).`;
}

export function isReleaseSource(path) {
  return !path.startsWith("src/generated/") && !path.endsWith(".DS_Store") &&
    (rootFiles.includes(path) || roots.some((root) => path.startsWith(`${root}/`)));
}
export function sourceFiles(cwd) {
  const files = rootFiles.filter((path) => existsSync(join(cwd, path)));
  function walk(path) {
    for (const entry of readdirSync(join(cwd, path), { withFileTypes: true })) {
      const relative = `${path}/${entry.name}`;
      if (entry.isDirectory()) walk(relative);
      else if (isReleaseSource(relative)) files.push(relative);
    }
  }
  for (const root of roots) if (existsSync(join(cwd, root))) walk(root);
  return files.sort();
}
export function blobHash(contents) {
  return createHash("sha1").update(`blob ${contents.length}\0`).update(contents).digest("hex");
}
export async function verifyArchive(client, commit, cwd) {
  const tree = await client.sourceTree(commit);
  const expected = tree.filter((entry) => entry.type === "blob" && isReleaseSource(entry.path));
  const actual = sourceFiles(cwd);
  const expectedNames = expected.map((entry) => entry.path).sort();
  if (JSON.stringify(expectedNames) !== JSON.stringify(actual)) {
    const expectedSet = new Set(expectedNames), actualSet = new Set(actual);
    const added = actual.filter((path) => !expectedSet.has(path)).slice(0, 10);
    const removed = expectedNames.filter((path) => !actualSet.has(path)).slice(0, 10);
    throw new Error(`File source berbeda dari tag GitHub. Ditambahkan: ${JSON.stringify(added)}. Dihapus: ${JSON.stringify(removed)}. Deploy source commit tag tersebut.`);
  }
  for (const entry of expected) {
    const file = join(cwd, entry.path);
    if (!lstatSync(file).isFile())
      throw new Error(`Isi source berbeda dari tag GitHub: ${JSON.stringify(entry.path)}. Deploy source commit tag tersebut.`);
    const contents = readFileSync(file);
    if (blobHash(contents) === entry.sha) continue;
    const issue = entry.path === "next.config.ts" ? hostingerConfigIssue(contents, entry.sha, cwd) : "";
    if (issue === null) continue;
    throw new Error(`Isi source berbeda dari tag GitHub: ${JSON.stringify(entry.path)}. ${issue} Deploy source commit tag tersebut.`);
  }
}
