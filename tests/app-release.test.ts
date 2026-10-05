import { test } from "node:test";
import assert from "node:assert/strict";
import {
  releaseTagSchema, orderedSnapshot, compareReleaseTags, developmentSnapshot,
} from "../src/domain/app-release";

const commit = "a".repeat(40);
const entry = (tag: string) => ({ tag, title: "Pembaruan Jatahin", publishedAt: null, notes: "" });

test("versi hanya menerima tag SemVer stabil tanpa nol di depan atau karakter path", () => {
  for (const tag of ["v1.0.0", "v0.1.0", "v12.34.56"]) assert.equal(releaseTagSchema.safeParse(tag).success, true);
  for (const tag of ["1.0.0", "v01.0.0", "v1.0", "v1.0.0-beta.1", "v1.0.0+sha", "v1.0.0/../main", " v1.0.0"]) {
    assert.equal(releaseTagSchema.safeParse(tag).success, false, tag);
  }
});

test("urutan versi memakai angka, bukan urutan alfabet atau tanggal publish", () => {
  assert.equal(compareReleaseTags("v1.10.0", "v1.9.9"), 1);
  assert.equal(compareReleaseTags("v1.0.0", "v1.0.0"), 0);
  assert.equal(compareReleaseTags("v1.2.3", "v2.0.0"), -1);
  assert.equal(compareReleaseTags("v999999999999999999.0.0", "v999999999999999998.0.0"), 1);
  const snapshot = orderedSnapshot({ version: "v1.10.0", commit, releases: [entry("v1.0.0"), entry("v1.10.0"), entry("v1.9.9")] });
  assert.deepEqual(snapshot.releases.map((release) => release.tag), ["v1.10.0", "v1.9.9", "v1.0.0"]);
});

test("snapshot menolak rilis masa depan, duplikat, commit rusak dan versi tanpa entri", () => {
  for (const snapshot of [
    { version: "v1.0.0", commit, releases: [entry("v1.0.0"), entry("v1.1.0")] },
    { version: "v1.0.0", commit, releases: [entry("v1.0.0"), entry("v1.0.0")] },
    { version: "v1.0.0", commit: "main", releases: [entry("v1.0.0")] },
    { version: "v1.0.0", commit, releases: [] },
    { version: null, commit, releases: [entry("v1.0.0")] },
  ]) assert.throws(() => orderedSnapshot(snapshot));
  assert.deepEqual(developmentSnapshot(), { version: null, commit: null, releases: [] });
});

test("snapshot hanya memuat field publik; catatan dipertahankan sebagai teks", () => {
  const notes = '<script>alert("xss")</script>\n\n- Catatan baru';
  const snapshot = { version: "v1.0.0", commit, releases: [{ ...entry("v1.0.0"), notes }] };
  assert.equal(orderedSnapshot(snapshot).releases[0].notes, notes);
  assert.throws(() => orderedSnapshot({ ...snapshot, GITHUB_TOKEN: "test-only-token" }));
  assert.throws(() => orderedSnapshot({ ...snapshot, releases: [{ ...entry("v1.0.0"), publishedAt: "tanggal-buatan" }] }));
});
