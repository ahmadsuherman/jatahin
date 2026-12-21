import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, mkdirSync, readFileSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { prepareSnapshot } from "../scripts/prepare-release.mjs";
import { blobHash, sourceFiles, verifyArchive } from "../scripts/verify-release-source.mjs";

const commit = "a".repeat(40);
const original = readFileSync(new URL("../next.config.ts", import.meta.url));
const wrapper = readFileSync(new URL("./fixtures/hostinger-next.config.txt", import.meta.url), "utf8");
const originalName = "6ac4b6247d6eb.next.config.ts";
const tree = [{ path: "next.config.ts", type: "blob", sha: blobHash(original) }];
const client = {
  sourceTree: async () => tree,
  tags: async () => [{ name: "v1.1.0", commit: { sha: commit } }],
  releases: async () => [],
  ancestor: async () => true,
};

async function withWrappedConfig(run) {
  const directory = mkdtempSync(join(tmpdir(), "jatahin-hostinger-wrapper-"));
  try {
    writeFileSync(join(directory, "next.config.ts"), wrapper);
    writeFileSync(join(directory, originalName), original);
    await run(directory);
  } finally { rmSync(directory, { recursive: true, force: true }); }
}

test("pembungkus Hostinger memvalidasi konfigurasi asli terhadap blob tag", async () => {
  await withWrappedConfig(async (directory) => {
    assert.deepEqual(sourceFiles(directory), ["next.config.ts"]);
    await verifyArchive(client, commit, directory);
    assert.deepEqual(readFileSync(join(directory, originalName)), original);
    assert.equal(readFileSync(join(directory, "next.config.ts"), "utf8"), wrapper);
  });
});

test("pembungkus menerima spasi dan tanda kutip setara", async () => {
  await withWrappedConfig(async (directory) => {
    writeFileSync(join(directory, "next.config.ts"), wrapper.replaceAll('"', "'").replaceAll("\n", " "));
    await verifyArchive(client, commit, directory);
  });
});

test("salinan Hostinger tanpa newline terakhir tetap cocok dengan blob tag", async () => {
  await withWrappedConfig(async (directory) => {
    writeFileSync(join(directory, "next.config.ts"), wrapper.replace("6ac4b6247d6eb", "6ac4c2c394e21"));
    writeFileSync(join(directory, "6ac4c2c394e21.next.config.ts"), original.subarray(0, -1));
    await verifyArchive(client, commit, directory);
  });
});

test("newline terakhir yang ditambahkan Hostinger juga diperbolehkan", async () => {
  await withWrappedConfig(async (directory) => {
    writeFileSync(join(directory, originalName), Buffer.concat([original, Buffer.from("\n")]));
    await verifyArchive(client, commit, directory);
  });
});

for (const hasGit of [false, true]) {
  test(`persiapan rilis menerima pembungkus ${hasGit ? "pada checkout kotor" : "pada arsip tanpa Git"}`, async () => {
    await withWrappedConfig(async (directory) => {
      const snapshot = await prepareSnapshot({
        env: { SITE_URL: "https://jatahin.example", GITHUB_REPOSITORY: "test-owner/jatahin", APP_RELEASE_TAG: "v1.1.0", APP_RELEASE_COMMIT: commit },
        checkout: { commit: hasGit ? commit : null, tags: [], dirty: hasGit, repository: "test-owner/jatahin" },
        clientFactory: () => client, cwd: directory,
      });
      assert.equal(snapshot.version, "v1.1.0");
      assert.equal(snapshot.commit, commit);
      writeFileSync(join(directory, originalName), original.toString("utf8").replace("poweredByHeader: false", "poweredByHeader: true"));
      await assert.rejects(prepareSnapshot({
        env: { SITE_URL: "https://jatahin.example", GITHUB_REPOSITORY: "test-owner/jatahin", APP_RELEASE_TAG: "v1.1.0", APP_RELEASE_COMMIT: commit },
        checkout: { commit: hasGit ? commit : null, tags: [], dirty: hasGit, repository: "test-owner/jatahin" },
        clientFactory: () => client, cwd: directory,
      }), /Isi source.*next\.config\.ts/);
    });
  });
}

const invalidWrappers = [
  ["opsi tambahan", wrapper.replace('output: "standalone",', 'output: "standalone", poweredByHeader: true,')],
  ["output selain standalone", wrapper.replace('"standalone"', '"export"')],
  ["path traversal", wrapper.replace('"./6ac4b6247d6eb', '"../6ac4b6247d6eb')],
  ["path absolut", wrapper.replace('"./6ac4b6247d6eb', '"/6ac4b6247d6eb')],
  ["file tanpa nama hash", wrapper.replace("6ac4b6247d6eb", "original")],
  ["spread konfigurasi hilang", wrapper.replace("...baseConfig,", "")],
  ["spread menimpa opsi output", wrapper.replace('...baseConfig,\n  output: "standalone",', 'output: "standalone",\n  ...baseConfig,')],
  ["export berbeda", wrapper.replace("export default config;", "export default baseConfig;")],
  ["import tambahan", 'import "./injected";\n' + wrapper],
  ["kode tambahan", wrapper + '\nthrow new Error("verifier must not execute this");'],
  ["pengubahan konfigurasi sebelum export", wrapper.replace("export default config;", "baseConfig.poweredByHeader = true;\nexport default config;")],
];

for (const [name, contents] of invalidWrappers) {
  test(`pembungkus menolak ${name}`, async () => {
    await withWrappedConfig(async (directory) => {
      writeFileSync(join(directory, "next.config.ts"), contents);
      await assert.rejects(verifyArchive(client, commit, directory), /Isi source.*next\.config\.ts/);
    });
  });
}

test("konfigurasi asli wajib ada dan berupa file biasa", async () => {
  await withWrappedConfig(async (directory) => {
    const file = join(directory, originalName);
    rmSync(file);
    await assert.rejects(verifyArchive(client, commit, directory), /Konfigurasi asli Hostinger tidak ditemukan/);
    mkdirSync(file);
    await assert.rejects(verifyArchive(client, commit, directory), /Konfigurasi asli Hostinger harus berupa file biasa/);
    rmSync(file, { recursive: true });
    writeFileSync(join(directory, "real-config.ts"), original);
    symlinkSync("real-config.ts", file);
    await assert.rejects(verifyArchive(client, commit, directory), /Konfigurasi asli Hostinger harus berupa file biasa/);
  });
});

test("next.config.ts yang berupa symlink tetap ditolak", async () => {
  await withWrappedConfig(async (directory) => {
    rmSync(join(directory, "next.config.ts"));
    symlinkSync(originalName, join(directory, "next.config.ts"));
    await assert.rejects(verifyArchive(client, commit, directory), /Isi source/);
  });
});

test("file asli yang diimpor harus cocok, bukan salinan lain atau pembungkus bertingkat", async () => {
  await withWrappedConfig(async (directory) => {
    writeFileSync(join(directory, "abcdef1234567.next.config.ts"), original);
    writeFileSync(join(directory, originalName), wrapper);
    await assert.rejects(verifyArchive(client, commit, directory), /Isi source/);
    writeFileSync(join(directory, originalName), Buffer.concat([original, Buffer.from("\n\n")]));
    await assert.rejects(verifyArchive(client, commit, directory), /Konfigurasi asli Hostinger berbeda dari tag/);
  });
});

test("pengecualian pembungkus tidak berlaku pada konfigurasi JS", async () => {
  await withWrappedConfig(async (directory) => {
    rmSync(join(directory, "next.config.ts"));
    writeFileSync(join(directory, "next.config.js"), wrapper);
    await assert.rejects(verifyArchive({ sourceTree: async () => [{ ...tree[0], path: "next.config.js" }] }, commit, directory), /Isi source/);
  });
});

test("source lain tetap wajib cocok saat pembungkus valid", async () => {
  await withWrappedConfig(async (directory) => {
    const packageSource = Buffer.from('{"name":"test-only"}');
    const mixedClient = { sourceTree: async () => [...tree, { path: "package.json", type: "blob", sha: blobHash(packageSource) }] };
    writeFileSync(join(directory, "package.json"), packageSource);
    await verifyArchive(mixedClient, commit, directory);
    writeFileSync(join(directory, "package.json"), '{"name":"changed"}');
    await assert.rejects(verifyArchive(mixedClient, commit, directory), /Isi source.*package\.json/);
  });
});

const requireWrapper = readFileSync(new URL("./fixtures/hostinger-next.config.require.txt", import.meta.url), "utf8");
const requireName = "6b289418ef571.next.config.ts";

async function withRequireWrapper(contents, run) {
  const directory = mkdtempSync(join(tmpdir(), "jatahin-hostinger-require-"));
  try {
    writeFileSync(join(directory, "next.config.ts"), contents);
    writeFileSync(join(directory, requireName), original);
    await run(directory);
  } finally { rmSync(directory, { recursive: true, force: true }); }
}

test("pembungkus Hostinger format require dikenali dan konfigurasi aslinya diperiksa", async () => {
  await withRequireWrapper(requireWrapper, async (directory) => {
    await verifyArchive(client, commit, directory);
    writeFileSync(join(directory, requireName), original.toString("utf8").replace("poweredByHeader: false", "poweredByHeader: true"));
    await assert.rejects(verifyArchive(client, commit, directory), /Konfigurasi asli Hostinger berbeda dari tag/);
  });
});

test("pembungkus format require menerima variasi tanda kutip, tanpa komentar, dan tanpa ekstensi", async () => {
  for (const contents of [
    requireWrapper.replaceAll('"', "'"),
    requireWrapper.replaceAll("// @ts-ignore\n", ""),
    requireWrapper.replace(".next.config.ts\"", ".next.config\""),
  ]) await withRequireWrapper(contents, (directory) => verifyArchive(client, commit, directory));
});

const invalidRequireWrappers = [
  ["opsi tambahan", requireWrapper.replace('output: "standalone",', 'output: "standalone", poweredByHeader: true,')],
  ["output selain standalone", requireWrapper.replace('"standalone"', '"export"')],
  ["path traversal", requireWrapper.replace('"./6b289418ef571', '"../6b289418ef571')],
  ["file tanpa nama hash", requireWrapper.replace("6b289418ef571", "original")],
  ["export berbeda", requireWrapper.replace("module.exports = config;", "module.exports = baseConfig;")],
  ["fallback berbeda", requireWrapper.replace("baseModule.default ?? baseModule", "{}")],
  ["komentar yang menelan kode", requireWrapper.replace("// @ts-ignore\nconst baseModule", "// @ts-ignore const baseModule")],
  ["kode tambahan", requireWrapper + '\nrequire("./injected");'],
  ["require tambahan", 'require("./injected");\n' + requireWrapper],
];

for (const [name, contents] of invalidRequireWrappers) {
  test(`pembungkus format require menolak ${name}`, async () => {
    await withRequireWrapper(contents, async (directory) => {
      await assert.rejects(verifyArchive(client, commit, directory), /Isi source.*next\.config\.ts/);
    });
  });
}
