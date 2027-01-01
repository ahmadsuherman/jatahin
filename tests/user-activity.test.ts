import assert from "node:assert/strict";
import { test } from "node:test";
import { pageWindow } from "../src/domain/page-window";
import { activityBounds, sinceLabel, userGroup } from "../src/domain/user-activity";

const now = new Date("2027-01-31T03:00:00+07:00");
const at = (value: string) => new Date(`${value}+07:00`);

test("kelompok mengikuti tanggal WIB: 7 hari aktif, 30 hari jarang, sisanya tidak aktif", () => {
  const group = (value: string) => userGroup({ lastActiveAt: at(value), deactivatedAt: null }, now);
  assert.equal(group("2027-01-31T02:00:00"), "aktif");
  assert.equal(group("2027-01-24T00:00:00"), "aktif");
  assert.equal(group("2027-01-23T23:59:59"), "jarang");
  assert.equal(group("2027-01-01T00:00:00"), "jarang");
  assert.equal(group("2026-12-31T23:59:59"), "pasif");
  assert.equal(userGroup({ lastActiveAt: now, deactivatedAt: now }, now), "nonaktif");
  assert.equal(activityBounds(now).active.toISOString(), at("2027-01-24T00:00:00").toISOString());
});

test("waktu terakhir ditulis singkat", () => {
  const label = (value: string) => sinceLabel(at(value), now);
  assert.equal(label("2027-01-31T00:10:00"), "Hari ini");
  assert.equal(label("2027-01-30T23:50:00"), "Kemarin");
  assert.equal(label("2027-01-10T12:00:00"), "21 hari lalu");
  assert.equal(label("2026-10-31T12:00:00"), "3 bulan lalu");
});

test("nomor halaman selalu memuat awal, akhir, dan sekitar halaman aktif", () => {
  assert.deepEqual(pageWindow(1, 1), [1]);
  assert.deepEqual(pageWindow(2, 5), [1, 2, 3, 4, 5]);
  assert.deepEqual(pageWindow(1, 40), [1, 2, 3, "…", 40]);
  assert.deepEqual(pageWindow(3, 40), [1, 2, 3, "…", 40]);
  assert.deepEqual(pageWindow(4, 40), [1, "…", 4, "…", 40]);
  assert.deepEqual(pageWindow(38, 40), [1, "…", 38, 39, 40]);
  for (let pages = 1; pages <= 12; pages++) for (let page = 1; page <= pages; page++) {
    const shown = pageWindow(page, pages);
    assert.ok(shown.includes(page) && shown[0] === 1 && shown.at(-1) === pages && shown.length <= 5, `${page}/${pages}`);
  }
});
