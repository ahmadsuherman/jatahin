import { createHash } from "node:crypto";
import { readdirSync, readFileSync, existsSync, lstatSync } from "node:fs";
import { join } from "node:path";

const roots = ["src", "public", "prisma", "scripts"];
const rootFiles = ["package.json", "package-lock.json", "next.config.ts", "next.config.js", "next.config.mjs", "tsconfig.json", "tailwind.config.ts", "tailwind.config.js", "postcss.config.mjs", "postcss.config.js", "prisma.config.ts", "eslint.config.mjs", ".npmrc"];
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
    if (lstatSync(file).isSymbolicLink() || blobHash(readFileSync(file)) !== entry.sha)
      throw new Error(`Isi source berbeda dari tag GitHub: ${JSON.stringify(entry.path)}. Deploy source commit tag tersebut.`);
  }
}
