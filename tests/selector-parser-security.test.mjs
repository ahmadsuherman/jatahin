import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";

test("selector datar 400 KB diproses tanpa menghabiskan thread parser", () => {
  const result = spawnSync(process.execPath, ["--input-type=module", "-e", `
    import parser from "postcss-selector-parser";
    const input = ".a#a".repeat(100_000);
    const started = performance.now();
    const ast = parser().astSync(input);
    console.log(JSON.stringify({
      bytes: input.length, nodes: ast.first.nodes.length,
      preserved: ast.toString() === input, elapsedMs: performance.now() - started,
    }));
  `], { encoding: "utf8", timeout: 10_000, maxBuffer: 4096 });
  assert.equal(result.status, 0, "Parser harus selesai dalam batas proses terpisah 10 detik.");
  const report = JSON.parse(result.stdout);
  assert.equal(report.bytes, 400_000);
  assert.equal(report.nodes, 200_000);
  assert.equal(report.preserved, true);
});
